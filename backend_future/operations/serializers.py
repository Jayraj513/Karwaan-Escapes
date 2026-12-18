from django.db.models import Sum
from rest_framework import serializers
from operations.models import Batch, Booking, Customer, Enquiry, FollowUp, Participant


class BatchSerializer(serializers.ModelSerializer):
    trip_title = serializers.CharField(source="trip.title", read_only=True)
    trip_price = serializers.DecimalField(
        source="trip.price_per_person", max_digits=10, decimal_places=2, read_only=True
    )
    leader_name = serializers.SerializerMethodField()
    booked_seats = serializers.ReadOnlyField()
    available_seats = serializers.ReadOnlyField()

    class Meta:
        model = Batch
        fields = "__all__"

    def get_leader_name(self, obj):
        if obj.assigned_leader and obj.assigned_leader.user:
            return obj.assigned_leader.user.full_name
        return None


class CustomerSerializer(serializers.ModelSerializer):
    bookings_count = serializers.IntegerField(read_only=True, default=0)
    total_trips_attended = serializers.SerializerMethodField()
    total_amount_paid = serializers.SerializerMethodField()
    is_repeat = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = "__all__"

    def get_total_trips_attended(self, obj):
        return obj.bookings.filter(status__in=["CONFIRMED", "COMPLETED"]).count()

    def get_total_amount_paid(self, obj):
        total = 0
        for b in obj.bookings.all():
            total += float(b.amount_paid)
        return round(total, 2)

    def get_is_repeat(self, obj):
        return obj.bookings.exclude(status="CANCELLED").count() > 1


class ParticipantSerializer(serializers.ModelSerializer):
    class Meta:
        model = Participant
        fields = [
            "id",
            "booking",
            "full_name",
            "age",
            "gender",
            "phone",
            "emergency_contact",
            "medical_notes",
        ]
        read_only_fields = ["id", "booking"]


class BookingSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.full_name", read_only=True)
    customer_phone = serializers.CharField(source="customer.phone", read_only=True)
    customer_email = serializers.CharField(source="customer.email", read_only=True)
    trip_title = serializers.CharField(source="trip.title", read_only=True)
    batch_departure = serializers.DateField(source="batch.departure_date", read_only=True)
    batch_code = serializers.CharField(source="batch.batch_code", read_only=True)
    amount_paid = serializers.SerializerMethodField()
    remaining_balance = serializers.SerializerMethodField()
    participants = ParticipantSerializer(many=True, read_only=True)

    class Meta:
        model = Booking
        fields = "__all__"
        read_only_fields = ["id", "booking_reference", "created_by", "created_at", "updated_at"]

    def get_amount_paid(self, obj):
        return float(obj.amount_paid)

    def get_remaining_balance(self, obj):
        return float(obj.remaining_balance)


class BookingCreateSerializer(serializers.Serializer):
    customer_id = serializers.IntegerField(required=False)
    customer_name = serializers.CharField(required=False, max_length=140)
    customer_phone = serializers.CharField(required=False, max_length=24)
    customer_email = serializers.EmailField(required=False, allow_blank=True)
    customer_city = serializers.CharField(required=False, allow_blank=True)
    batch = serializers.IntegerField(required=True)
    participants_count = serializers.IntegerField(min_value=1, max_value=50)
    total_amount = serializers.DecimalField(
        max_digits=12, decimal_places=2, required=False, allow_null=True
    )
    status = serializers.ChoiceField(
        choices=Booking.Status.choices, default=Booking.Status.PENDING_PAYMENT
    )
    source = serializers.ChoiceField(
        choices=Booking.Source.choices, default=Booking.Source.MANUAL
    )
    internal_notes = serializers.CharField(required=False, allow_blank=True, default="")
    participants = ParticipantSerializer(many=True, required=False)


class FollowUpSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()

    class Meta:
        model = FollowUp
        fields = "__all__"
        read_only_fields = ["id", "created_by", "created_at", "updated_at"]

    def get_created_by_name(self, obj):
        return obj.created_by.full_name if obj.created_by else "System"


class EnquirySerializer(serializers.ModelSerializer):
    trip_title = serializers.CharField(source="interested_trip.title", read_only=True)
    assigned_staff_name = serializers.SerializerMethodField()
    follow_ups = FollowUpSerializer(many=True, read_only=True)
    converted_booking_ref = serializers.CharField(
        source="converted_booking.booking_reference", read_only=True
    )

    class Meta:
        model = Enquiry
        fields = "__all__"
        read_only_fields = [
            "id",
            "reference_code",
            "converted_booking",
            "created_at",
            "updated_at",
        ]

    def get_assigned_staff_name(self, obj):
        return obj.assigned_staff.full_name if obj.assigned_staff else None


class PublicEnquiryCreateSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=140)
    mobile_number = serializers.CharField(max_length=24)
    email = serializers.EmailField(required=False, allow_blank=True, default="")
    interested_trip = serializers.CharField(max_length=180)
    number_of_travellers = serializers.IntegerField(min_value=1, max_value=50)
    preferred_date = serializers.CharField(required=False, allow_blank=True, default="")
    message = serializers.CharField(min_length=5, max_length=2000)
    consent = serializers.BooleanField()

    def validate_consent(self, val):
        if not val:
            raise serializers.ValidationError("Consent confirmation is required.")
        return val
