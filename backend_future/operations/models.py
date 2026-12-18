import uuid
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Sum
from django.utils import timezone

from core.models import TimeStampedModel, User
from trips.models import Trip


def generate_booking_reference() -> str:
    date_part = timezone.localdate().strftime("%Y%m%d")
    rand_part = uuid.uuid4().hex[:5].upper()
    return f"KE-{date_part}-{rand_part}"


class Batch(TimeStampedModel):
    class Status(models.TextChoices):
        UPCOMING = "UPCOMING", "Upcoming"
        OPEN = "OPEN", "Open for Booking"
        ALMOST_FULL = "ALMOST_FULL", "Almost Full"
        FULL = "FULL", "Full"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    trip = models.ForeignKey(Trip, on_delete=models.PROTECT, related_name="batches")
    batch_code = models.CharField(max_length=48, blank=True, default="")
    departure_date = models.DateField(db_index=True)
    return_date = models.DateField()
    reporting_time = models.CharField(max_length=60, default="06:00 AM")
    meeting_point = models.CharField(max_length=200)
    max_capacity = models.PositiveSmallIntegerField(default=20)
    assigned_leader = models.ForeignKey(
        "leaders.TrekLeaderProfile",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="assigned_batches",
    )
    booking_deadline = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.OPEN, db_index=True
    )

    class Meta:
        ordering = ["departure_date"]
        verbose_name_plural = "Batches"
        indexes = [models.Index(fields=["trip", "departure_date", "status"])]

    def clean(self):
        if self.return_date < self.departure_date:
            raise ValidationError("Return date cannot be earlier than departure date.")
        if self.max_capacity < 1:
            raise ValidationError("Maximum capacity must be at least 1.")

    def save(self, *args, **kwargs):
        if not self.batch_code and self.trip_id:
            self.batch_code = f"{self.trip.slug[:12].upper()}-{self.departure_date.strftime('%y%m%d')}"
        super().save(*args, **kwargs)

    @property
    def booked_seats(self) -> int:
        agg = self.bookings.filter(
            status__in=["PENDING_PAYMENT", "CONFIRMED", "COMPLETED"]
        ).aggregate(total=Sum("participants_count"))
        return int(agg["total"] or 0)

    @property
    def available_seats(self) -> int:
        return max(0, self.max_capacity - self.booked_seats)

    def sync_capacity_status(self):
        if self.status in (self.Status.COMPLETED, self.Status.CANCELLED):
            return
        avail = self.available_seats
        if avail <= 0:
            new_status = self.Status.FULL
        elif avail <= max(2, int(self.max_capacity * 0.25)):
            new_status = self.Status.ALMOST_FULL
        else:
            new_status = self.Status.OPEN
        if self.status != new_status:
            self.status = new_status
            self.save(update_fields=["status", "updated_at"])

    def __str__(self) -> str:
        return f"{self.trip.title} ({self.departure_date})"


class Customer(TimeStampedModel):
    full_name = models.CharField(max_length=140)
    email = models.EmailField(blank=True, default="", db_index=True)
    phone = models.CharField(max_length=24, unique=True)
    city = models.CharField(max_length=80, blank=True, default="")
    emergency_contact_name = models.CharField(max_length=120, blank=True, default="")
    emergency_contact_phone = models.CharField(max_length=24, blank=True, default="")
    notes = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["full_name", "phone"])]

    def __str__(self) -> str:
        return f"{self.full_name} ({self.phone})"


class Booking(TimeStampedModel):
    class Status(models.TextChoices):
        ENQUIRY = "ENQUIRY", "Enquiry"
        PENDING_PAYMENT = "PENDING_PAYMENT", "Pending Payment"
        CONFIRMED = "CONFIRMED", "Confirmed"
        CANCELLED = "CANCELLED", "Cancelled"
        COMPLETED = "COMPLETED", "Completed"
        REFUNDED = "REFUNDED", "Refunded"

    class PaymentStatus(models.TextChoices):
        UNPAID = "UNPAID", "Unpaid"
        PARTIAL = "PARTIAL", "Partially Paid"
        PAID = "PAID", "Paid"
        REFUNDED = "REFUNDED", "Refunded"

    class Source(models.TextChoices):
        WEBSITE = "WEBSITE", "Website"
        MANUAL = "MANUAL", "Manual Staff"
        WHATSAPP = "WHATSAPP", "WhatsApp"
        PHONE = "PHONE", "Phone"
        REFERRAL = "REFERRAL", "Referral"

    booking_reference = models.CharField(
        max_length=32, unique=True, default=generate_booking_reference, editable=False
    )
    customer = models.ForeignKey(
        Customer, on_delete=models.PROTECT, related_name="bookings"
    )
    trip = models.ForeignKey(Trip, on_delete=models.PROTECT, related_name="bookings")
    batch = models.ForeignKey(Batch, on_delete=models.PROTECT, related_name="bookings")
    participants_count = models.PositiveSmallIntegerField(default=1)
    booking_date = models.DateField(default=timezone.localdate, db_index=True)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    payment_status = models.CharField(
        max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.UNPAID
    )
    status = models.CharField(
        max_length=24, choices=Status.choices, default=Status.PENDING_PAYMENT, db_index=True
    )
    source = models.CharField(
        max_length=20, choices=Source.choices, default=Source.MANUAL
    )
    internal_notes = models.TextField(blank=True, default="")
    created_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="created_bookings",
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "booking_date"]),
            models.Index(fields=["batch", "status"]),
        ]

    @property
    def amount_paid(self):
        agg = self.payments.filter(status="VERIFIED").aggregate(total=Sum("amount"))
        return agg["total"] or 0

    @property
    def remaining_balance(self):
        rem = self.total_amount - self.amount_paid
        return rem if rem > 0 else 0

    def __str__(self) -> str:
        return f"{self.booking_reference} — {self.customer.full_name}"


class Participant(TimeStampedModel):
    booking = models.ForeignKey(
        Booking, on_delete=models.CASCADE, related_name="participants"
    )
    full_name = models.CharField(max_length=140)
    age = models.PositiveSmallIntegerField(null=True, blank=True)
    gender = models.CharField(max_length=24, blank=True, default="")
    phone = models.CharField(max_length=24, blank=True, default="")
    emergency_contact = models.CharField(max_length=120, blank=True, default="")
    medical_notes = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["id"]

    def __str__(self) -> str:
        return f"{self.full_name} ({self.booking.booking_reference})"


class Enquiry(TimeStampedModel):
    class Status(models.TextChoices):
        NEW = "NEW", "New"
        CONTACTED = "CONTACTED", "Contacted"
        FOLLOW_UP = "FOLLOW_UP", "Follow-up"
        CONVERTED = "CONVERTED", "Converted"
        NOT_INTERESTED = "NOT_INTERESTED", "Not Interested"
        CLOSED = "CLOSED", "Closed"

    class Source(models.TextChoices):
        WEBSITE = "WEBSITE", "Public Website"
        WHATSAPP = "WHATSAPP", "WhatsApp"
        INSTAGRAM = "INSTAGRAM", "Instagram"
        PHONE = "PHONE", "Phone"
        REFERRAL = "REFERRAL", "Referral"

    reference_code = models.CharField(max_length=32, unique=True, blank=True)
    customer_name = models.CharField(max_length=140)
    email = models.EmailField(blank=True, default="")
    phone = models.CharField(max_length=24, db_index=True)
    interested_trip = models.ForeignKey(
        Trip,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="enquiries",
    )
    interested_trip_name = models.CharField(max_length=180, blank=True, default="")
    participant_count = models.PositiveSmallIntegerField(default=1)
    preferred_date = models.CharField(max_length=100, blank=True, default="")
    message = models.TextField()
    source = models.CharField(
        max_length=20, choices=Source.choices, default=Source.WEBSITE
    )
    assigned_staff = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="assigned_enquiries",
    )
    status = models.CharField(
        max_length=24, choices=Status.choices, default=Status.NEW, db_index=True
    )
    follow_up_date = models.DateField(null=True, blank=True, db_index=True)
    internal_notes = models.TextField(blank=True, default="")
    converted_booking = models.OneToOneField(
        Booking,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="source_enquiry",
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Enquiries"
        indexes = [models.Index(fields=["status", "created_at"])]

    def save(self, *args, **kwargs):
        if not self.reference_code:
            self.reference_code = f"ENQ-{timezone.localdate().strftime('%y%m%d')}-{uuid.uuid4().hex[:5].upper()}"
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.reference_code} — {self.customer_name}"


class FollowUp(TimeStampedModel):
    enquiry = models.ForeignKey(
        Enquiry, on_delete=models.CASCADE, related_name="follow_ups"
    )
    created_by = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL
    )
    note = models.TextField()
    next_follow_up_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"FollowUp on {self.enquiry.reference_code}"
