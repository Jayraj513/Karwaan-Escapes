from datetime import timedelta
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Count
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from core.audit import create_notification, record_audit
from core.models import AuditLog, Notification, User
from core.permissions import IsOwner, IsOwnerOrStaff
from finance.exports import stream_csv_response, stream_xlsx_response
from operations.models import Batch, Booking, Customer, Enquiry, FollowUp, Participant
from operations.serializers import (
    BatchSerializer,
    BookingCreateSerializer,
    BookingSerializer,
    CustomerSerializer,
    EnquirySerializer,
    FollowUpSerializer,
    ParticipantSerializer,
    PublicEnquiryCreateSerializer,
)
from operations.services import (
    convert_enquiry_to_booking,
    create_booking_atomic,
    update_booking_atomic,
)
from trips.models import Trip


class BatchViewSet(viewsets.ModelViewSet):
    queryset = Batch.objects.select_related("trip", "assigned_leader__user")
    serializer_class = BatchSerializer
    permission_classes = [IsOwnerOrStaff]
    filterset_fields = ["trip", "status", "assigned_leader"]
    search_fields = ["batch_code", "meeting_point", "trip__title"]
    ordering_fields = ["departure_date", "created_at", "max_capacity"]

    def perform_create(self, serializer):
        batch = serializer.save()
        if batch.assigned_leader and batch.assigned_leader.user:
            create_notification(
                event_type=Notification.EventType.LEADER_ASSIGNMENT,
                title=f"Batch assigned: {batch.trip.title}",
                message=f"You are assigned to {batch.trip.title} departing {batch.departure_date}.",
                recipient=batch.assigned_leader.user,
                related_model="Batch",
                related_id=batch.id,
            )
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name="Batch",
            object_id=batch.id,
            object_repr=str(batch),
            request=self.request,
        )

    def perform_update(self, serializer):
        batch = serializer.save()
        if batch.assigned_leader and batch.assigned_leader.user:
            create_notification(
                event_type=Notification.EventType.LEADER_ASSIGNMENT,
                title=f"Batch update: {batch.trip.title}",
                message=f"Assigned batch {batch.batch_code} ({batch.departure_date}) was updated.",
                recipient=batch.assigned_leader.user,
                related_model="Batch",
                related_id=batch.id,
            )
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.UPDATE,
            model_name="Batch",
            object_id=batch.id,
            object_repr=str(batch),
            request=self.request,
        )


class CustomerViewSet(viewsets.ModelViewSet):
    serializer_class = CustomerSerializer
    permission_classes = [IsOwnerOrStaff]
    search_fields = ["full_name", "phone", "email", "city"]
    filterset_fields = ["city"]

    def get_queryset(self):
        return Customer.objects.annotate(
            bookings_count=Count("bookings")
        ).prefetch_related("bookings__payments")

    @action(detail=False, methods=["get"], permission_classes=[IsOwner])
    def export(self, request):
        fmt = request.query_params.get("export_format", "csv").lower()
        rows = [
            [
                c.id,
                c.full_name,
                c.phone,
                c.email,
                c.city,
                c.bookings.filter(status__in=["CONFIRMED", "COMPLETED"]).count(),
                sum(float(b.amount_paid) for b in c.bookings.all()),
            ]
            for c in self.filter_queryset(self.get_queryset())
        ]
        headers = [
            "ID",
            "Full Name",
            "Phone",
            "Email",
            "City",
            "Trips Attended",
            "Total Paid (INR)",
        ]
        if fmt == "xlsx":
            return stream_xlsx_response("karwaan-customers.xlsx", "Customers", headers, rows)
        return stream_csv_response("karwaan-customers.csv", headers, rows)


class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [IsOwnerOrStaff]
    filterset_fields = ["status", "payment_status", "trip", "batch", "source"]
    search_fields = [
        "booking_reference",
        "customer__full_name",
        "customer__phone",
        "trip__title",
    ]
    ordering_fields = ["booking_date", "created_at", "total_amount"]

    def get_queryset(self):
        qs = Booking.objects.select_related(
            "customer", "trip", "batch"
        ).prefetch_related("participants", "payments")
        date_from = self.request.query_params.get("date_from")
        date_to = self.request.query_params.get("date_to")
        if date_from:
            qs = qs.filter(booking_date__gte=date_from)
        if date_to:
            qs = qs.filter(booking_date__lte=date_to)
        return qs

    def create(self, request, *args, **kwargs):
        ser = BookingCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data

        if d.get("customer_id"):
            customer = Customer.objects.get(id=d["customer_id"])
        elif d.get("customer_phone") and d.get("customer_name"):
            customer, _ = Customer.objects.get_or_create(
                phone=d["customer_phone"].strip(),
                defaults={
                    "full_name": d["customer_name"].strip(),
                    "email": d.get("customer_email", ""),
                    "city": d.get("customer_city", ""),
                },
            )
        else:
            return Response(
                {"error": "Provide customer_id or customer_name + customer_phone."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            booking = create_booking_atomic(
                customer=customer,
                batch_id=d["batch"],
                participants_count=d["participants_count"],
                total_amount=d.get("total_amount"),
                status=d.get("status", Booking.Status.PENDING_PAYMENT),
                source=d.get("source", Booking.Source.MANUAL),
                internal_notes=d.get("internal_notes", ""),
                participants_data=d.get("participants"),
                actor=request.user,
                request=request,
            )
        except (DjangoValidationError, Batch.DoesNotExist) as exc:
            return Response(
                {"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST
            )

        return Response(
            BookingSerializer(booking).data, status=status.HTTP_201_CREATED
        )

    def partial_update(self, request, *args, **kwargs):
        booking = self.get_object()
        try:
            updated = update_booking_atomic(
                booking_id=booking.id,
                new_status=request.data.get("status"),
                new_participants_count=(
                    int(request.data["participants_count"])
                    if "participants_count" in request.data
                    else None
                ),
                new_total_amount=request.data.get("total_amount"),
                internal_notes=request.data.get("internal_notes"),
                actor=request.user,
                request=request,
            )
        except (DjangoValidationError, ValueError) as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(BookingSerializer(updated).data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        try:
            updated = update_booking_atomic(
                booking_id=booking.id,
                new_status=Booking.Status.CANCELLED,
                internal_notes=request.data.get("reason", booking.internal_notes),
                actor=request.user,
                request=request,
            )
        except DjangoValidationError as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(BookingSerializer(updated).data)

    @action(detail=True, methods=["post"])
    def add_participant(self, request, pk=None):
        booking = self.get_object()
        ser = ParticipantSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        participant = ser.save(booking=booking)
        return Response(
            ParticipantSerializer(participant).data, status=status.HTTP_201_CREATED
        )


class EnquiryViewSet(viewsets.ModelViewSet):
    queryset = Enquiry.objects.select_related(
        "interested_trip", "assigned_staff", "converted_booking"
    ).prefetch_related("follow_ups__created_by")
    serializer_class = EnquirySerializer
    permission_classes = [IsOwnerOrStaff]
    filterset_fields = ["status", "source", "assigned_staff", "interested_trip"]
    search_fields = [
        "reference_code",
        "customer_name",
        "phone",
        "email",
        "interested_trip_name",
    ]

    def perform_create(self, serializer):
        enq = serializer.save()
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name="Enquiry",
            object_id=enq.id,
            object_repr=enq.reference_code,
            request=self.request,
        )

    def perform_update(self, serializer):
        enq = serializer.save()
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.UPDATE,
            model_name="Enquiry",
            object_id=enq.id,
            object_repr=enq.reference_code,
            changes={"status": enq.status},
            request=self.request,
        )

    @action(detail=True, methods=["post"])
    def add_follow_up(self, request, pk=None):
        enquiry = self.get_object()
        ser = FollowUpSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        fu = ser.save(enquiry=enquiry, created_by=request.user)
        if fu.next_follow_up_date:
            enquiry.follow_up_date = fu.next_follow_up_date
            enquiry.status = Enquiry.Status.FOLLOW_UP
            enquiry.save(update_fields=["follow_up_date", "status", "updated_at"])
        return Response(FollowUpSerializer(fu).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def convert(self, request, pk=None):
        enquiry = self.get_object()
        batch_id = request.data.get("batch")
        if not batch_id:
            return Response(
                {"error": "Please select a departure batch to convert this enquiry."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            booking = convert_enquiry_to_booking(
                enquiry_id=enquiry.id,
                batch_id=int(batch_id),
                participants_count=(
                    int(request.data["participants_count"])
                    if request.data.get("participants_count")
                    else None
                ),
                total_amount=request.data.get("total_amount"),
                city=request.data.get("city", ""),
                internal_notes=request.data.get("internal_notes", ""),
                actor=request.user,
                request=request,
            )
        except (DjangoValidationError, Batch.DoesNotExist, ValueError) as exc:
            return Response({"error": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        return Response(BookingSerializer(booking).data, status=status.HTTP_201_CREATED)


class PublicEnquirySubmitView(APIView):
    """Public website enquiry submission endpoint with duplicate & rate throttling."""

    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "public_enquiry"

    def post(self, request):
        ser = PublicEnquiryCreateSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data

        phone = d["mobile_number"].strip()
        trip_name = d["interested_trip"].strip()

        # Duplicate guard: identical phone + trip in last 10 minutes
        recent_cutoff = timezone.now() - timedelta(minutes=10)
        existing = Enquiry.objects.filter(
            phone=phone,
            interested_trip_name__iexact=trip_name,
            created_at__gte=recent_cutoff,
        ).first()
        if existing:
            return Response(
                {
                    "success": True,
                    "duplicate": True,
                    "referenceId": existing.reference_code,
                    "message": "Your recent enquiry for this trip is already logged with our team.",
                    "receivedAt": existing.created_at.isoformat(),
                },
                status=status.HTTP_200_OK,
            )

        matched_trip = Trip.objects.filter(
            title__iexact=trip_name, status=Trip.Status.PUBLISHED
        ).first()

        enq = Enquiry.objects.create(
            customer_name=d["full_name"].strip(),
            email=d.get("email", "").strip(),
            phone=phone,
            interested_trip=matched_trip,
            interested_trip_name=trip_name,
            participant_count=d["number_of_travellers"],
            preferred_date=d.get("preferred_date", "").strip(),
            message=d["message"].strip(),
            source=Enquiry.Source.WEBSITE,
            status=Enquiry.Status.NEW,
        )

        create_notification(
            event_type=Notification.EventType.NEW_ENQUIRY,
            title=f"New website enquiry: {enq.customer_name}",
            message=f"{enq.customer_name} enquired about {trip_name} ({enq.participant_count} traveller(s)).",
            target_role=User.Role.STAFF,
            related_model="Enquiry",
            related_id=enq.id,
        )
        create_notification(
            event_type=Notification.EventType.NEW_ENQUIRY,
            title=f"New website enquiry: {enq.customer_name}",
            message=f"{enq.customer_name} enquired about {trip_name} ({enq.participant_count} traveller(s)).",
            target_role=User.Role.OWNER,
            related_model="Enquiry",
            related_id=enq.id,
        )

        return Response(
            {
                "success": True,
                "mode": "live",
                "referenceId": enq.reference_code,
                "message": "Thank you. Your trip enquiry has been recorded by Karwaan Escapes.",
                "receivedAt": enq.created_at.isoformat(),
            },
            status=status.HTTP_201_CREATED,
        )
