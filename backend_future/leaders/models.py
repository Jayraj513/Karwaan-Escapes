from django.db import models
from core.models import TimeStampedModel, User
from trips.models import validate_image_file


class TrekLeaderProfile(TimeStampedModel):
    user = models.OneToOneField(
        User, on_delete=models.CASCADE, related_name="leader_profile"
    )
    specialization = models.CharField(max_length=140, blank=True, default="Sahyadri & Coastal Trails")
    experience_years = models.PositiveSmallIntegerField(default=0)
    emergency_phone = models.CharField(max_length=24, blank=True, default="")
    is_available = models.BooleanField(default=True, db_index=True)
    bio = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["user__first_name", "user__username"]

    def __str__(self) -> str:
        return self.user.full_name


class LeaderAssignment(TimeStampedModel):
    leader = models.ForeignKey(
        TrekLeaderProfile, on_delete=models.CASCADE, related_name="assignments"
    )
    batch = models.ForeignKey(
        "operations.Batch", on_delete=models.CASCADE, related_name="leader_assignments"
    )
    role_title = models.CharField(max_length=80, default="Lead Trek Coordinator")
    notes = models.TextField(blank=True, default="")
    assigned_by = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL
    )

    class Meta:
        unique_together = [("leader", "batch")]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.leader} -> {self.batch}"


class BatchAttendance(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        PRESENT = "PRESENT", "Present"
        ABSENT = "ABSENT", "Absent"

    batch = models.ForeignKey(
        "operations.Batch", on_delete=models.CASCADE, related_name="attendances"
    )
    participant = models.OneToOneField(
        "operations.Participant", on_delete=models.CASCADE, related_name="attendance"
    )
    status = models.CharField(
        max_length=16, choices=Status.choices, default=Status.PENDING
    )
    notes = models.CharField(max_length=200, blank=True, default="")
    marked_by = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL
    )

    class Meta:
        ordering = ["participant__id"]

    def __str__(self) -> str:
        return f"{self.participant.full_name}: {self.status}"


class TrekReport(TimeStampedModel):
    class ProgressStatus(models.TextChoices):
        SCHEDULED = "SCHEDULED", "Scheduled"
        BRIEFED = "BRIEFED", "Briefed & Departed"
        IN_PROGRESS = "IN_PROGRESS", "On Trail"
        COMPLETED = "COMPLETED", "Trek Completed"
        INCIDENT_LOGGED = "INCIDENT_LOGGED", "Completed with Notes"

    batch = models.OneToOneField(
        "operations.Batch", on_delete=models.CASCADE, related_name="trek_report"
    )
    leader = models.ForeignKey(
        TrekLeaderProfile, on_delete=models.CASCADE, related_name="trek_reports"
    )
    progress_status = models.CharField(
        max_length=24, choices=ProgressStatus.choices, default=ProgressStatus.SCHEDULED
    )
    summary = models.TextField()
    weather_conditions = models.CharField(max_length=160, blank=True, default="")
    highlights = models.TextField(blank=True, default="")
    issues_or_feedback = models.TextField(blank=True, default="")
    submitted_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-submitted_at"]

    def __str__(self) -> str:
        return f"Report: {self.batch}"


class CompletionPhoto(TimeStampedModel):
    batch = models.ForeignKey(
        "operations.Batch", on_delete=models.CASCADE, related_name="completion_photos"
    )
    uploaded_by = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL
    )
    image = models.ImageField(
        upload_to="trek_completions/", validators=[validate_image_file]
    )
    caption = models.CharField(max_length=200, blank=True, default="")

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Photo for {self.batch}"
