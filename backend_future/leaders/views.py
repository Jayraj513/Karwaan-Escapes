from django.db.models import Count, Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from core.audit import create_notification, record_audit
from core.models import AuditLog, Notification, User
from core.permissions import IsOwnerOrStaff, IsOwnerStaffOrLeader
from leaders.models import (
    BatchAttendance,
    CompletionPhoto,
    LeaderAssignment,
    TrekLeaderProfile,
    TrekReport,
)
from leaders.serializers import (
    BatchAttendanceSerializer,
    CompletionPhotoSerializer,
    LeaderAssignmentSerializer,
    TrekLeaderProfileSerializer,
    TrekReportSerializer,
)
from operations.models import Batch, Participant
from operations.serializers import BatchSerializer


class TrekLeaderProfileViewSet(viewsets.ModelViewSet):
    serializer_class = TrekLeaderProfileSerializer
    permission_classes = [IsOwnerOrStaff]
    search_fields = ["user__first_name", "user__last_name", "user__email", "specialization"]
    filterset_fields = ["is_available"]

    def get_queryset(self):
        return TrekLeaderProfile.objects.select_related("user").annotate(
            assigned_batches_count=Count("assigned_batches", distinct=True)
        )

    @action(detail=False, methods=["post"])
    def create_with_account(self, request):
        """Creates a LEADER user account + TrekLeaderProfile in one request."""
        email = request.data.get("email", "").strip()
        username = (request.data.get("username") or email).strip()
        password = request.data.get("password", "")
        first_name = request.data.get("first_name", "").strip()
        last_name = request.data.get("last_name", "").strip()
        phone = request.data.get("phone", "").strip()
        if not email or not password or not first_name:
            return Response(
                {"error": "first_name, email, and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if User.objects.filter(Q(email=email) | Q(username=username)).exists():
            return Response(
                {"error": "A user with this email or username already exists."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = User(
            username=username,
            email=email,
            first_name=first_name,
            last_name=last_name,
            phone=phone,
            role=User.Role.LEADER,
        )
        user.set_password(password)
        user.save()
        profile = TrekLeaderProfile.objects.create(
            user=user,
            specialization=request.data.get("specialization", "Sahyadri & Coastal Trails"),
            experience_years=int(request.data.get("experience_years") or 0),
            emergency_phone=request.data.get("emergency_phone", ""),
            is_available=bool(request.data.get("is_available", True)),
            bio=request.data.get("bio", ""),
        )
        record_audit(
            actor=request.user,
            action=AuditLog.Action.CREATE,
            model_name="TrekLeaderProfile",
            object_id=profile.id,
            object_repr=user.full_name,
            request=request,
        )
        return Response(
            TrekLeaderProfileSerializer(profile).data,
            status=status.HTTP_201_CREATED,
        )


class LeaderAssignmentViewSet(viewsets.ModelViewSet):
    queryset = LeaderAssignment.objects.select_related(
        "leader__user", "batch__trip"
    )
    serializer_class = LeaderAssignmentSerializer
    permission_classes = [IsOwnerOrStaff]
    filterset_fields = ["leader", "batch"]

    def perform_create(self, serializer):
        assignment = serializer.save(assigned_by=self.request.user)
        batch = assignment.batch
        if batch.assigned_leader_id != assignment.leader_id:
            batch.assigned_leader = assignment.leader
            batch.save(update_fields=["assigned_leader", "updated_at"])
        create_notification(
            event_type=Notification.EventType.LEADER_ASSIGNMENT,
            title=f"Trek Assignment: {batch.trip.title}",
            message=f"You have been assigned to {batch.trip.title} on {batch.departure_date}.",
            recipient=assignment.leader.user,
            related_model="Batch",
            related_id=batch.id,
        )
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name="LeaderAssignment",
            object_id=assignment.id,
            object_repr=str(assignment),
            request=self.request,
        )


class LeaderPortalViewSet(viewsets.ReadOnlyModelViewSet):
    """Dedicated role-isolated portal endpoints for Trek Leaders (and Owner/Staff preview)."""

    serializer_class = BatchSerializer
    permission_classes = [IsOwnerStaffOrLeader]

    def get_queryset(self):
        qs = Batch.objects.select_related("trip", "assigned_leader__user")
        if self.request.user.role == User.Role.LEADER:
            return qs.filter(
                Q(assigned_leader__user=self.request.user)
                | Q(leader_assignments__leader__user=self.request.user)
            ).distinct()
        return qs

    @action(detail=True, methods=["get"])
    def workspace(self, request, pk=None):
        batch = self.get_object()
        participants = Participant.objects.filter(
            booking__batch=batch,
            booking__status__in=["CONFIRMED", "PENDING_PAYMENT", "COMPLETED"],
        ).select_related("booking__customer")

        attendance_map = {
            a.participant_id: BatchAttendanceSerializer(a).data
            for a in BatchAttendance.objects.filter(batch=batch).select_related("participant__booking")
        }

        participant_rows = []
        for p in participants:
            att = attendance_map.get(p.id)
            participant_rows.append(
                {
                    "participant_id": p.id,
                    "full_name": p.full_name,
                    "phone": p.phone or p.booking.customer.phone,
                    "emergency_contact": p.emergency_contact,
                    "booking_reference": p.booking.booking_reference,
                    "booking_status": p.booking.status,
                    "attendance_status": att["status"] if att else "PENDING",
                    "attendance_notes": att["notes"] if att else "",
                }
            )

        report_obj = getattr(batch, "trek_report", None)
        photos = CompletionPhoto.objects.filter(batch=batch)
        return Response(
            {
                "batch": BatchSerializer(batch).data,
                "participants": participant_rows,
                "report": TrekReportSerializer(report_obj).data if report_obj else None,
                "photos": CompletionPhotoSerializer(
                    photos, many=True, context={"request": request}
                ).data,
            }
        )

    @action(detail=True, methods=["post"])
    def attendance(self, request, pk=None):
        batch = self.get_object()
        records = request.data.get("records", [])
        if not isinstance(records, list):
            return Response(
                {"error": "records must be a list of {participant_id, status, notes}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        updated = []
        for item in records:
            pid = item.get("participant_id")
            st = item.get("status", "PRESENT")
            if st not in BatchAttendance.Status.values:
                continue
            participant = Participant.objects.filter(
                id=pid, booking__batch=batch
            ).first()
            if not participant:
                continue
            att, _ = BatchAttendance.objects.update_or_create(
                participant=participant,
                defaults={
                    "batch": batch,
                    "status": st,
                    "notes": item.get("notes", "")[:200],
                    "marked_by": request.user,
                },
            )
            updated.append(BatchAttendanceSerializer(att).data)

        record_audit(
            actor=request.user,
            action=AuditLog.Action.UPDATE,
            model_name="BatchAttendance",
            object_id=batch.id,
            object_repr=f"Attendance for {batch.batch_code}",
            changes={"count": len(updated)},
            request=request,
        )
        return Response({"updated": updated})

    @action(detail=True, methods=["post"])
    def report(self, request, pk=None):
        batch = self.get_object()
        leader_profile = getattr(request.user, "leader_profile", None) or batch.assigned_leader
        if not leader_profile:
            return Response(
                {"error": "No trek leader profile is linked to this account or batch."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        progress_status = request.data.get(
            "progress_status", TrekReport.ProgressStatus.IN_PROGRESS
        )
        report_obj, _ = TrekReport.objects.update_or_create(
            batch=batch,
            defaults={
                "leader": leader_profile,
                "progress_status": progress_status,
                "summary": request.data.get("summary", ""),
                "weather_conditions": request.data.get("weather_conditions", ""),
                "highlights": request.data.get("highlights", ""),
                "issues_or_feedback": request.data.get("issues_or_feedback", ""),
            },
        )

        if progress_status in (
            TrekReport.ProgressStatus.COMPLETED,
            TrekReport.ProgressStatus.INCIDENT_LOGGED,
        ):
            batch.status = Batch.Status.COMPLETED
            batch.save(update_fields=["status", "updated_at"])

        record_audit(
            actor=request.user,
            action=AuditLog.Action.UPDATE,
            model_name="TrekReport",
            object_id=report_obj.id,
            object_repr=str(batch),
            changes={"progress_status": progress_status},
            request=request,
        )
        return Response(TrekReportSerializer(report_obj).data)

    @action(
        detail=True,
        methods=["post"],
        parser_classes=[MultiPartParser, FormParser, JSONParser],
    )
    def photos(self, request, pk=None):
        batch = self.get_object()
        ser = CompletionPhotoSerializer(data={
            "batch": batch.id,
            "image": request.data.get("image"),
            "caption": request.data.get("caption", ""),
        })
        ser.is_valid(raise_exception=True)
        photo = ser.save(uploaded_by=request.user)
        return Response(
            CompletionPhotoSerializer(photo, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )
