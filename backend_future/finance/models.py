import os
import uuid
from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone

from core.models import TimeStampedModel, User
from operations.models import Batch, Booking, Customer
from trips.models import Trip


def validate_receipt_file(file_obj):
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp", ".pdf"):
        raise ValidationError("Receipts must be JPG, PNG, WEBP, or PDF files.")
    if file_obj.size > 5 * 1024 * 1024:
        raise ValidationError("Receipt size must be 5 MB or less.")


class Payment(TimeStampedModel):
    class Method(models.TextChoices):
        UPI = "UPI", "UPI"
        BANK_TRANSFER = "BANK_TRANSFER", "Bank Transfer"
        CASH = "CASH", "Cash"
        OTHER = "OTHER", "Other Approved"

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        SUBMITTED = "SUBMITTED", "Submitted"
        VERIFIED = "VERIFIED", "Verified"
        FAILED = "FAILED", "Failed"
        REFUNDED = "REFUNDED", "Refunded"

    payment_reference = models.CharField(max_length=32, unique=True, blank=True)
    booking = models.ForeignKey(
        Booking, on_delete=models.PROTECT, related_name="payments"
    )
    customer = models.ForeignKey(
        Customer, on_delete=models.PROTECT, related_name="payments"
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    payment_date = models.DateField(default=timezone.localdate, db_index=True)
    method = models.CharField(
        max_length=24, choices=Method.choices, default=Method.UPI
    )
    transaction_reference = models.CharField(max_length=120, blank=True, default="")
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.SUBMITTED, db_index=True
    )
    recorded_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="recorded_payments",
    )
    verified_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="verified_payments",
    )
    verified_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True, default="")

    # Future Razorpay gateway readiness (inactive until approved)
    gateway_provider = models.CharField(max_length=32, blank=True, default="")
    gateway_order_id = models.CharField(max_length=120, blank=True, default="")
    gateway_payment_id = models.CharField(max_length=120, blank=True, default="")

    class Meta:
        ordering = ["-payment_date", "-created_at"]
        indexes = [models.Index(fields=["status", "payment_date"])]

    def clean(self):
        if self.amount <= 0:
            raise ValidationError("Payment amount must be greater than zero.")

    def save(self, *args, **kwargs):
        if not self.payment_reference:
            self.payment_reference = f"PAY-{timezone.localdate().strftime('%y%m%d')}-{uuid.uuid4().hex[:5].upper()}"
        if self.booking_id and not self.customer_id:
            self.customer = self.booking.customer
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.payment_reference} ({self.amount} INR - {self.status})"


class Expense(TimeStampedModel):
    class Category(models.TextChoices):
        TRANSPORT = "TRANSPORT", "Transportation"
        ACCOMMODATION = "ACCOMMODATION", "Accommodation"
        FOOD = "FOOD", "Food"
        LEADER_FEE = "LEADER_FEE", "Trek Leader Payments"
        EQUIPMENT = "EQUIPMENT", "Equipment"
        PERMISSIONS = "PERMISSIONS", "Permissions"
        MISC = "MISC", "Miscellaneous"

    class ApprovalStatus(models.TextChoices):
        PENDING = "PENDING", "Pending Approval"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    expense_reference = models.CharField(max_length=32, unique=True, blank=True)
    trip = models.ForeignKey(Trip, on_delete=models.PROTECT, related_name="expenses")
    batch = models.ForeignKey(
        Batch, null=True, blank=True, on_delete=models.SET_NULL, related_name="expenses"
    )
    category = models.CharField(
        max_length=24, choices=Category.choices, default=Category.MISC, db_index=True
    )
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    expense_date = models.DateField(default=timezone.localdate, db_index=True)
    paid_by = models.CharField(max_length=120)
    description = models.TextField(blank=True, default="")
    receipt = models.FileField(
        upload_to="expense_receipts/",
        null=True,
        blank=True,
        validators=[validate_receipt_file],
    )
    approval_status = models.CharField(
        max_length=20,
        choices=ApprovalStatus.choices,
        default=ApprovalStatus.PENDING,
        db_index=True,
    )
    submitted_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="submitted_expenses",
    )
    approved_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="approved_expenses",
    )
    approved_at = models.DateTimeField(null=True, blank=True)
    rejection_reason = models.CharField(max_length=240, blank=True, default="")

    class Meta:
        ordering = ["-expense_date", "-created_at"]
        indexes = [models.Index(fields=["approval_status", "expense_date"])]

    def clean(self):
        if self.amount <= 0:
            raise ValidationError("Expense amount must be greater than zero.")

    def save(self, *args, **kwargs):
        if not self.expense_reference:
            self.expense_reference = f"EXP-{timezone.localdate().strftime('%y%m%d')}-{uuid.uuid4().hex[:5].upper()}"
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.expense_reference} ({self.category}: {self.amount})"
