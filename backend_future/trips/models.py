import os
from django.core.exceptions import ValidationError
from django.db import models
from core.models import TimeStampedModel, User


def validate_image_file(file_obj):
    ext = os.path.splitext(file_obj.name)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".webp"):
        raise ValidationError("Only JPG, PNG, and WEBP images are allowed.")
    if file_obj.size > 5 * 1024 * 1024:
        raise ValidationError("Image file size must be 5 MB or less.")


class TripCategory(TimeStampedModel):
    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=96, unique=True)
    description = models.TextField(blank=True, default="")
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "name"]
        verbose_name_plural = "Trip Categories"

    def __str__(self) -> str:
        return self.name


class Trip(TimeStampedModel):
    class Difficulty(models.TextChoices):
        EASY = "EASY", "Easy"
        MODERATE = "MODERATE", "Moderate"
        CHALLENGING = "CHALLENGING", "Challenging"

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PUBLISHED = "PUBLISHED", "Published"
        UNPUBLISHED = "UNPUBLISHED", "Unpublished"
        ARCHIVED = "ARCHIVED", "Archived"

    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True)
    category = models.ForeignKey(
        TripCategory, on_delete=models.PROTECT, related_name="trips"
    )
    destination = models.CharField(max_length=160)
    region = models.CharField(max_length=120, blank=True, default="Sahyadri Range")
    difficulty = models.CharField(
        max_length=20, choices=Difficulty.choices, default=Difficulty.MODERATE
    )
    duration_days = models.PositiveSmallIntegerField(default=2)
    duration_label = models.CharField(max_length=64, default="2 Days / 1 Night")
    start_date = models.DateField(null=True, blank=True, db_index=True)
    end_date = models.DateField(null=True, blank=True)
    booking_open_date = models.DateField(null=True, blank=True)
    booking_close_date = models.DateField(null=True, blank=True)
    price_per_person = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    default_capacity = models.PositiveSmallIntegerField(default=20)
    short_description = models.TextField()
    long_description = models.TextField(blank=True, default="")
    highlights = models.JSONField(default=list, blank=True)
    itinerary = models.JSONField(default=list, blank=True)
    inclusions = models.JSONField(default=list, blank=True)
    exclusions = models.JSONField(default=list, blank=True)
    things_to_carry = models.JSONField(default=list, blank=True)
    important_instructions = models.JSONField(default=list, blank=True)
    faqs = models.JSONField(default=list, blank=True)
    cancellation_policy = models.TextField(blank=True, default="")
    cover_image_url = models.CharField(max_length=500, blank=True, default="")
    is_featured = models.BooleanField(default=False, db_index=True)
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.DRAFT, db_index=True
    )
    created_by = models.ForeignKey(
        User,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="created_trips",
    )

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "is_featured"]),
            models.Index(fields=["category", "status"]),
        ]

    def clean(self):
        if bool(self.start_date) != bool(self.end_date):
            raise ValidationError(
                {"end_date": "Provide both Trip Start Date and Trip End Date, or leave both blank."}
            )
        if self.start_date and self.end_date:
            if self.end_date < self.start_date:
                raise ValidationError(
                    {"end_date": "Trip End Date cannot be earlier than Trip Start Date."}
                )
            nights = (self.end_date - self.start_date).days
            days = nights + 1
            self.duration_days = days
            self.duration_label = (
                "1 Day"
                if nights == 0
                else f"{days} Days / {nights} Night{'s' if nights != 1 else ''}"
            )
        if self.booking_open_date and self.booking_close_date:
            if self.booking_close_date < self.booking_open_date:
                raise ValidationError(
                    {"booking_close_date": "Booking Closing Date cannot be earlier than Booking Opening Date."}
                )
        if self.end_date:
            if self.booking_open_date and self.booking_open_date > self.end_date:
                raise ValidationError(
                    {"booking_open_date": "Booking Opening Date cannot be after Trip End Date."}
                )
            if self.booking_close_date and self.booking_close_date > self.end_date:
                raise ValidationError(
                    {"booking_close_date": "Booking Closing Date cannot be after Trip End Date."}
                )

    def __str__(self) -> str:
        return f"{self.title} [{self.status}]"


class TripImage(TimeStampedModel):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(
        upload_to="trips/", blank=True, null=True, validators=[validate_image_file]
    )
    image_url = models.CharField(max_length=500, blank=True, default="")
    caption = models.CharField(max_length=200, blank=True, default="")
    alt_text = models.CharField(max_length=200, blank=True, default="")
    is_cover = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-is_cover", "sort_order", "id"]

    def __str__(self) -> str:
        return f"{self.trip.title} image #{self.id}"


class GalleryImage(TimeStampedModel):
    class Aspect(models.TextChoices):
        LANDSCAPE = "landscape", "Landscape"
        PORTRAIT = "portrait", "Portrait"
        WIDE = "wide", "Wide"

    title = models.CharField(max_length=140)
    environment = models.CharField(max_length=120)
    image = models.ImageField(
        upload_to="gallery/", blank=True, null=True, validators=[validate_image_file]
    )
    image_url = models.CharField(max_length=500, blank=True, default="")
    alt_text = models.CharField(max_length=240, blank=True, default="")
    aspect = models.CharField(
        max_length=16, choices=Aspect.choices, default=Aspect.LANDSCAPE
    )
    is_published = models.BooleanField(default=True, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "-created_at"]

    def __str__(self) -> str:
        return self.title


class FAQ(TimeStampedModel):
    category = models.CharField(max_length=80, default="General")
    question = models.CharField(max_length=280)
    answer = models.TextField()
    is_published = models.BooleanField(default=True, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["sort_order", "id"]
        verbose_name = "FAQ"

    def __str__(self) -> str:
        return self.question


class WebsiteContent(TimeStampedModel):
    key = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=240, blank=True, default="")
    body = models.TextField(blank=True, default="")
    is_published = models.BooleanField(default=True, db_index=True)
    updated_by = models.ForeignKey(
        User, null=True, blank=True, on_delete=models.SET_NULL
    )

    class Meta:
        ordering = ["key"]

    def __str__(self) -> str:
        return self.key
