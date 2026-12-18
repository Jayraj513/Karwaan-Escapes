from django.contrib.auth.models import AbstractUser
from django.db import models


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class User(AbstractUser):
    class Role(models.TextChoices):
        OWNER = "OWNER", "Owner / Super Admin"
        STAFF = "STAFF", "Operations Staff"
        LEADER = "LEADER", "Trek Leader"

    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=20, choices=Role.choices, default=Role.STAFF, db_index=True
    )
    phone = models.CharField(max_length=24, blank=True, default="")
    department = models.CharField(max_length=80, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    REQUIRED_FIELDS = ["email", "first_name", "last_name"]

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["role", "is_active"])]

    @property
    def full_name(self) -> str:
        name = f"{self.first_name} {self.last_name}".strip()
        return name or self.username

    def __str__(self) -> str:
        return f"{self.full_name} ({self.role})"


class BusinessSetting(TimeStampedModel):
    company_name = models.CharField(max_length=120, default="Karwaan Escapes")
    support_email = models.EmailField(blank=True, default="")
    support_phone = models.CharField(max_length=24, blank=True, default="")
    whatsapp_number = models.CharField(max_length=24, blank=True, default="")
    currency = models.CharField(max_length=8, default="INR")
    razorpay_enabled = models.BooleanField(default=False)
    notifications_enabled = models.BooleanField(default=False)
    booking_terms_note = models.TextField(blank=True, default="")
    updated_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="updated_settings",
    )

    class Meta:
        verbose_name = "Business Setting"

    def __str__(self) -> str:
        return self.company_name


class Notification(TimeStampedModel):
    class EventType(models.TextChoices):
        NEW_ENQUIRY = "NEW_ENQUIRY", "New Enquiry"
        NEW_BOOKING = "NEW_BOOKING", "New Booking"
        PAYMENT_SUBMITTED = "PAYMENT_SUBMITTED", "Payment Submitted"
        PAYMENT_VERIFIED = "PAYMENT_VERIFIED", "Payment Verified"
        UPCOMING_TREK = "UPCOMING_TREK", "Upcoming Trek"
        PENDING_BALANCE = "PENDING_BALANCE", "Pending Balance"
        LEADER_ASSIGNMENT = "LEADER_ASSIGNMENT", "Leader Assignment"
        EXPENSE_APPROVAL = "EXPENSE_APPROVAL", "Expense Approval"
        FOLLOW_UP_REMINDER = "FOLLOW_UP_REMINDER", "Follow-up Reminder"

    recipient = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    target_role = models.CharField(
        max_length=20, choices=User.Role.choices, blank=True, default=""
    )
    event_type = models.CharField(
        max_length=32, choices=EventType.choices, db_index=True
    )
    title = models.CharField(max_length=160)
    message = models.TextField()
    related_model = models.CharField(max_length=64, blank=True, default="")
    related_id = models.CharField(max_length=64, blank=True, default="")
    is_read = models.BooleanField(default=False, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["target_role", "is_read", "created_at"])]

    def __str__(self) -> str:
        return f"[{self.event_type}] {self.title}"


class AuditLog(models.Model):
    class Action(models.TextChoices):
        CREATE = "CREATE", "Create"
        UPDATE = "UPDATE", "Update"
        DELETE = "DELETE", "Delete"
        STATUS_CHANGE = "STATUS_CHANGE", "Status Change"
        VERIFY_PAYMENT = "VERIFY_PAYMENT", "Verify Payment"
        APPROVE_EXPENSE = "APPROVE_EXPENSE", "Approve Expense"
        CONVERT_ENQUIRY = "CONVERT_ENQUIRY", "Convert Enquiry"
        LOGIN = "LOGIN", "Login"

    actor = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="audit_logs",
    )
    actor_email = models.CharField(max_length=160, blank=True, default="")
    action = models.CharField(max_length=32, choices=Action.choices, db_index=True)
    model_name = models.CharField(max_length=80, db_index=True)
    object_id = models.CharField(max_length=64, blank=True, default="")
    object_repr = models.CharField(max_length=200, blank=True, default="")
    changes = models.JSONField(default=dict, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["model_name", "object_id"])]

    def __str__(self) -> str:
        return f"{self.action} {self.model_name}#{self.object_id}"
