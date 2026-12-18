from rest_framework import serializers
from core.serializers import UserSerializer
from leaders.models import (
    BatchAttendance,
    CompletionPhoto,
    LeaderAssignment,
    TrekLeaderProfile,
    TrekReport,
)


class TrekLeaderProfileSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source="user", read_only=True)
    full_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    phone = serializers.CharField(source="user.phone", read_only=True)
    assigned_batches_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = TrekLeaderProfile
        fields = "__all__"


class LeaderAssignmentSerializer(serializers.ModelSerializer):
    leader_name = serializers.CharField(source="leader.user.full_name", read_only=True)
    batch_code = serializers.CharField(source="batch.batch_code", read_only=True)
    trip_title = serializers.CharField(source="batch.trip.title", read_only=True)
    departure_date = serializers.DateField(source="batch.departure_date", read_only=True)

    class Meta:
        model = LeaderAssignment
        fields = "__all__"
        read_only_fields = ["id", "assigned_by", "created_at", "updated_at"]


class BatchAttendanceSerializer(serializers.ModelSerializer):
    participant_name = serializers.CharField(source="participant.full_name", read_only=True)
    participant_phone = serializers.CharField(source="participant.phone", read_only=True)
    booking_reference = serializers.CharField(
        source="participant.booking.booking_reference", read_only=True
    )

    class Meta:
        model = BatchAttendance
        fields = "__all__"
        read_only_fields = ["id", "marked_by", "created_at", "updated_at"]


class TrekReportSerializer(serializers.ModelSerializer):
    leader_name = serializers.CharField(source="leader.user.full_name", read_only=True)

    class Meta:
        model = TrekReport
        fields = "__all__"
        read_only_fields = ["id", "leader", "submitted_at", "created_at", "updated_at"]


class CompletionPhotoSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = CompletionPhoto
        fields = "__all__"
        read_only_fields = ["id", "uploaded_by", "created_at", "updated_at"]

    def get_image_url(self, obj):
        if not obj.image:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.image.url) if request else obj.image.url
