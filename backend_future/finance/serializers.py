from rest_framework import serializers
from finance.models import Expense, Payment


class PaymentSerializer(serializers.ModelSerializer):
    booking_reference = serializers.CharField(
        source="booking.booking_reference", read_only=True
    )
    customer_name = serializers.CharField(source="customer.full_name", read_only=True)
    trip_title = serializers.CharField(source="booking.trip.title", read_only=True)
    verified_by_name = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = "__all__"
        read_only_fields = [
            "id",
            "payment_reference",
            "customer",
            "status",
            "recorded_by",
            "verified_by",
            "verified_at",
            "created_at",
            "updated_at",
        ]

    def get_verified_by_name(self, obj):
        return obj.verified_by.full_name if obj.verified_by else None


class ExpenseSerializer(serializers.ModelSerializer):
    trip_title = serializers.CharField(source="trip.title", read_only=True)
    batch_code = serializers.CharField(source="batch.batch_code", read_only=True)
    submitted_by_name = serializers.SerializerMethodField()
    approved_by_name = serializers.SerializerMethodField()
    receipt_url = serializers.SerializerMethodField()

    class Meta:
        model = Expense
        fields = "__all__"
        read_only_fields = [
            "id",
            "expense_reference",
            "approval_status",
            "submitted_by",
            "approved_by",
            "approved_at",
            "rejection_reason",
            "created_at",
            "updated_at",
        ]

    def get_submitted_by_name(self, obj):
        return obj.submitted_by.full_name if obj.submitted_by else None

    def get_approved_by_name(self, obj):
        return obj.approved_by.full_name if obj.approved_by else None

    def get_receipt_url(self, obj):
        if not obj.receipt:
            return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.receipt.url) if request else obj.receipt.url
