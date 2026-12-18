from django.db import transaction
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from core.audit import create_notification, record_audit
from core.models import AuditLog, Notification, User
from core.permissions import IsOwnerOrStaff, IsOwnerStaffOrLeader
from finance.analytics import build_dashboard_payload, generate_report_table
from finance.exports import stream_csv_response, stream_xlsx_response
from finance.models import Expense, Payment
from finance.serializers import ExpenseSerializer, PaymentSerializer
from operations.models import Batch, Booking


def sync_booking_payment_state(booking: Booking):
    verified_total = booking.amount_paid
    if verified_total <= 0:
        booking.payment_status = Booking.PaymentStatus.UNPAID
    elif verified_total < booking.total_amount:
        booking.payment_status = Booking.PaymentStatus.PARTIAL
    else:
        booking.payment_status = Booking.PaymentStatus.PAID

    if (
        verified_total > 0
        and verified_total >= booking.total_amount
        and booking.status == Booking.Status.PENDING_PAYMENT
    ):
        booking.status = Booking.Status.CONFIRMED

    booking.save(update_fields=["payment_status", "status", "updated_at"])
    booking.batch.sync_capacity_status()


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related(
        "booking__trip", "booking__batch", "customer", "verified_by"
    )
    serializer_class = PaymentSerializer
    permission_classes = [IsOwnerOrStaff]
    filterset_fields = ["status", "method", "booking", "customer"]
    search_fields = [
        "payment_reference",
        "transaction_reference",
        "booking__booking_reference",
        "customer__full_name",
    ]

    def perform_create(self, serializer):
        payment = serializer.save(
            recorded_by=self.request.user, status=Payment.Status.SUBMITTED
        )
        create_notification(
            event_type=Notification.EventType.PAYMENT_SUBMITTED,
            title=f"Payment recorded: {payment.payment_reference}",
            message=f"{payment.amount} INR submitted for {payment.booking.booking_reference} awaiting verification.",
            target_role=User.Role.OWNER,
            related_model="Payment",
            related_id=payment.id,
        )
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name="Payment",
            object_id=payment.id,
            object_repr=payment.payment_reference,
            changes={"amount": str(payment.amount), "status": payment.status},
            request=self.request,
        )

    @action(detail=True, methods=["post"])
    def verify(self, request, pk=None):
        with transaction.atomic():
            payment = Payment.objects.select_for_update().select_related(
                "booking__batch"
            ).get(id=pk)
            if payment.status == Payment.Status.VERIFIED:
                return Response(
                    {"error": "Payment is already verified."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            payment.status = Payment.Status.VERIFIED
            payment.verified_by = request.user
            payment.verified_at = timezone.now()
            payment.save(update_fields=["status", "verified_by", "verified_at", "updated_at"])

            booking = Booking.objects.select_for_update().get(id=payment.booking_id)
            sync_booking_payment_state(booking)

        create_notification(
            event_type=Notification.EventType.PAYMENT_VERIFIED,
            title=f"Payment verified: {payment.payment_reference}",
            message=f"{payment.amount} INR verified for {booking.booking_reference}.",
            target_role=User.Role.OWNER,
            related_model="Payment",
            related_id=payment.id,
        )
        record_audit(
            actor=request.user,
            action=AuditLog.Action.VERIFY_PAYMENT,
            model_name="Payment",
            object_id=payment.id,
            object_repr=payment.payment_reference,
            changes={"amount": str(payment.amount), "booking": booking.booking_reference},
            request=request,
        )
        return Response(PaymentSerializer(payment).data)

    @action(detail=True, methods=["post"])
    def mark_failed(self, request, pk=None):
        payment = self.get_object()
        payment.status = Payment.Status.FAILED
        payment.notes = request.data.get("notes", payment.notes)
        payment.save(update_fields=["status", "notes", "updated_at"])
        sync_booking_payment_state(payment.booking)
        return Response(PaymentSerializer(payment).data)

    @action(detail=True, methods=["post"])
    def refund(self, request, pk=None):
        with transaction.atomic():
            payment = Payment.objects.select_for_update().select_related("booking").get(id=pk)
            payment.status = Payment.Status.REFUNDED
            payment.notes = request.data.get("notes", payment.notes)
            payment.save(update_fields=["status", "notes", "updated_at"])
            booking = Booking.objects.select_for_update().get(id=payment.booking_id)
            sync_booking_payment_state(booking)
            if booking.amount_paid == 0:
                booking.payment_status = Booking.PaymentStatus.REFUNDED
                booking.status = Booking.Status.REFUNDED
                booking.save(update_fields=["payment_status", "status", "updated_at"])
                booking.batch.sync_capacity_status()

        record_audit(
            actor=request.user,
            action=AuditLog.Action.STATUS_CHANGE,
            model_name="Payment",
            object_id=payment.id,
            object_repr=payment.payment_reference,
            changes={"status": "REFUNDED"},
            request=request,
        )
        return Response(PaymentSerializer(payment).data)


class ExpenseViewSet(viewsets.ModelViewSet):
    serializer_class = ExpenseSerializer
    permission_classes = [IsOwnerStaffOrLeader]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ["category", "approval_status", "trip", "batch"]
    search_fields = ["expense_reference", "paid_by", "description", "trip__title"]

    def get_queryset(self):
        qs = Expense.objects.select_related(
            "trip", "batch", "submitted_by", "approved_by"
        )
        if self.request.user.role == User.Role.LEADER:
            return qs.filter(submitted_by=self.request.user)
        return qs

    def create(self, request, *args, **kwargs):
        if request.user.role == User.Role.LEADER:
            batch_id = request.data.get("batch")
            if not batch_id:
                return Response(
                    {"error": "Trek leaders must attach expenses to an assigned batch."},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            batch = Batch.objects.filter(id=batch_id).first()
            if not batch or (
                batch.assigned_leader and batch.assigned_leader.user_id != request.user.id
            ):
                return Response(
                    {"error": "You can only submit expenses for your assigned batch."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        return super().create(request, *args, **kwargs)

    def perform_create(self, serializer):
        expense = serializer.save(
            submitted_by=self.request.user,
            approval_status=Expense.ApprovalStatus.PENDING,
        )
        create_notification(
            event_type=Notification.EventType.EXPENSE_APPROVAL,
            title=f"Expense pending approval: {expense.expense_reference}",
            message=f"{expense.amount} INR ({expense.category}) submitted by {self.request.user.full_name}.",
            target_role=User.Role.OWNER,
            related_model="Expense",
            related_id=expense.id,
        )
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name="Expense",
            object_id=expense.id,
            object_repr=expense.expense_reference,
            changes={"amount": str(expense.amount), "category": expense.category},
            request=self.request,
        )

    @action(detail=True, methods=["post"], permission_classes=[IsOwnerOrStaff])
    def approve(self, request, pk=None):
        expense = self.get_object()
        expense.approval_status = Expense.ApprovalStatus.APPROVED
        expense.approved_by = request.user
        expense.approved_at = timezone.now()
        expense.save(update_fields=["approval_status", "approved_by", "approved_at", "updated_at"])
        record_audit(
            actor=request.user,
            action=AuditLog.Action.APPROVE_EXPENSE,
            model_name="Expense",
            object_id=expense.id,
            object_repr=expense.expense_reference,
            changes={"status": "APPROVED"},
            request=request,
        )
        return Response(ExpenseSerializer(expense, context={"request": request}).data)

    @action(detail=True, methods=["post"], permission_classes=[IsOwnerOrStaff])
    def reject(self, request, pk=None):
        expense = self.get_object()
        expense.approval_status = Expense.ApprovalStatus.REJECTED
        expense.approved_by = request.user
        expense.approved_at = timezone.now()
        expense.rejection_reason = request.data.get("reason", "")
        expense.save(
            update_fields=[
                "approval_status",
                "approved_by",
                "approved_at",
                "rejection_reason",
                "updated_at",
            ]
        )
        record_audit(
            actor=request.user,
            action=AuditLog.Action.APPROVE_EXPENSE,
            model_name="Expense",
            object_id=expense.id,
            object_repr=expense.expense_reference,
            changes={"status": "REJECTED", "reason": expense.rejection_reason},
            request=request,
        )
        return Response(ExpenseSerializer(expense, context={"request": request}).data)


class DashboardAnalyticsView(APIView):
    permission_classes = [IsOwnerOrStaff]

    def get(self, request):
        preset = request.query_params.get("preset", "all")
        date_from = request.query_params.get("date_from")
        date_to = request.query_params.get("date_to")
        data = build_dashboard_payload(preset=preset, date_from=date_from, date_to=date_to)
        return Response(data)


class ReportsView(APIView):
    permission_classes = [IsOwnerOrStaff]

    def get(self, request):
        report_type = request.query_params.get("type", "bookings")
        date_from = request.query_params.get("date_from")
        date_to = request.query_params.get("date_to")
        trip_id = request.query_params.get("trip")
        batch_id = request.query_params.get("batch")
        export_format = request.query_params.get("export_format", "json").lower()

        title, headers, rows = generate_report_table(
            report_type=report_type,
            date_from=date_from,
            date_to=date_to,
            trip_id=trip_id,
            batch_id=batch_id,
        )

        if export_format == "csv":
            return stream_csv_response(f"karwaan-{report_type}-report.csv", headers, rows)
        if export_format == "xlsx":
            return stream_xlsx_response(
                f"karwaan-{report_type}-report.xlsx", title, headers, rows
            )

        return Response(
            {
                "report_type": report_type,
                "title": title,
                "headers": headers,
                "rows": rows,
                "row_count": len(rows),
            }
        )
