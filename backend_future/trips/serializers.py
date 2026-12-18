from rest_framework import serializers
from trips.models import FAQ, GalleryImage, Trip, TripCategory, TripImage, WebsiteContent


class TripCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = TripCategory
        fields = "__all__"


class TripImageSerializer(serializers.ModelSerializer):
    resolved_url = serializers.SerializerMethodField()

    class Meta:
        model = TripImage
        fields = [
            "id",
            "trip",
            "image",
            "image_url",
            "resolved_url",
            "caption",
            "alt_text",
            "is_cover",
            "sort_order",
        ]

    def get_resolved_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class TripSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    images = TripImageSerializer(many=True, read_only=True)
    batches_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Trip
        fields = "__all__"
        read_only_fields = ["id", "created_by", "created_at", "updated_at"]

    def validate(self, attrs):
        start_date = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end_date = attrs.get("end_date", getattr(self.instance, "end_date", None))
        booking_open = attrs.get(
            "booking_open_date", getattr(self.instance, "booking_open_date", None)
        )
        booking_close = attrs.get(
            "booking_close_date", getattr(self.instance, "booking_close_date", None)
        )

        if bool(start_date) != bool(end_date):
            raise serializers.ValidationError(
                {"end_date": "Provide both Trip Start Date and Trip End Date."}
            )
        if start_date and end_date:
            if end_date < start_date:
                raise serializers.ValidationError(
                    {"end_date": "Trip End Date cannot be earlier than Trip Start Date."}
                )
            nights = (end_date - start_date).days
            days = nights + 1
            attrs["duration_days"] = days
            attrs["duration_label"] = (
                "1 Day"
                if nights == 0
                else f"{days} Days / {nights} Night{'s' if nights != 1 else ''}"
            )
        if booking_open and booking_close and booking_close < booking_open:
            raise serializers.ValidationError(
                {
                    "booking_close_date": "Booking Closing Date cannot be earlier than Booking Opening Date."
                }
            )
        if end_date:
            if booking_open and booking_open > end_date:
                raise serializers.ValidationError(
                    {"booking_open_date": "Booking Opening Date cannot be after Trip End Date."}
                )
            if booking_close and booking_close > end_date:
                raise serializers.ValidationError(
                    {"booking_close_date": "Booking Closing Date cannot be after Trip End Date."}
                )
        return attrs


class PublicTripSerializer(serializers.ModelSerializer):
    """Strictly public-safe trip payload without internal/financial fields."""

    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    images = TripImageSerializer(many=True, read_only=True)
    upcoming_batches = serializers.SerializerMethodField()

    class Meta:
        model = Trip
        fields = [
            "id",
            "title",
            "slug",
            "category_name",
            "category_slug",
            "destination",
            "region",
            "difficulty",
            "duration_days",
            "duration_label",
            "start_date",
            "end_date",
            "booking_open_date",
            "booking_close_date",
            "price_per_person",
            "short_description",
            "long_description",
            "highlights",
            "itinerary",
            "inclusions",
            "exclusions",
            "things_to_carry",
            "important_instructions",
            "faqs",
            "cancellation_policy",
            "cover_image_url",
            "is_featured",
            "images",
            "upcoming_batches",
        ]

    def get_upcoming_batches(self, obj):
        open_batches = obj.batches.filter(
            status__in=["UPCOMING", "OPEN", "ALMOST_FULL"]
        ).order_by("departure_date")[:6]
        return [
            {
                "id": b.id,
                "departure_date": b.departure_date,
                "return_date": b.return_date,
                "meeting_point": b.meeting_point,
                "available_seats": b.available_seats,
                "status": b.status,
            }
            for b in open_batches
        ]


class GalleryImageSerializer(serializers.ModelSerializer):
    resolved_url = serializers.SerializerMethodField()

    class Meta:
        model = GalleryImage
        fields = "__all__"

    def get_resolved_url(self, obj):
        if obj.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.image.url) if request else obj.image.url
        return obj.image_url


class FAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = FAQ
        fields = "__all__"


class WebsiteContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = WebsiteContent
        fields = "__all__"
        read_only_fields = ["id", "updated_by", "created_at", "updated_at"]
