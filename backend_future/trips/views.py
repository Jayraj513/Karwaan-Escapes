from django.db.models import Count
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from core.audit import record_audit
from core.models import AuditLog
from core.permissions import IsOwner, IsOwnerOrStaff
from trips.models import FAQ, GalleryImage, Trip, TripCategory, TripImage, WebsiteContent
from trips.serializers import (
    FAQSerializer,
    GalleryImageSerializer,
    PublicTripSerializer,
    TripCategorySerializer,
    TripImageSerializer,
    TripSerializer,
    WebsiteContentSerializer,
)


class TripCategoryViewSet(viewsets.ModelViewSet):
    queryset = TripCategory.objects.all()
    serializer_class = TripCategorySerializer
    permission_classes = [IsOwnerOrStaff]
    search_fields = ["name"]


class TripViewSet(viewsets.ModelViewSet):
    serializer_class = TripSerializer
    permission_classes = [IsOwnerOrStaff]
    search_fields = ["title", "destination", "region", "short_description"]
    filterset_fields = ["status", "category", "difficulty", "is_featured"]
    ordering_fields = ["created_at", "title", "price_per_person", "duration_days"]

    def get_queryset(self):
        return Trip.objects.select_related("category").prefetch_related("images").annotate(
            batches_count=Count("batches", distinct=True)
        )

    def perform_create(self, serializer):
        trip = serializer.save(created_by=self.request.user)
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name="Trip",
            object_id=trip.id,
            object_repr=trip.title,
            changes={"status": trip.status},
            request=self.request,
        )

    def perform_update(self, serializer):
        trip = serializer.save()
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.UPDATE,
            model_name="Trip",
            object_id=trip.id,
            object_repr=trip.title,
            changes={"status": trip.status, "is_featured": trip.is_featured},
            request=self.request,
        )

    def destroy(self, request, *args, **kwargs):
        if request.user.role != "OWNER":
            return Response(
                {"error": "Only the Owner can delete trips."},
                status=status.HTTP_403_FORBIDDEN,
            )
        trip = self.get_object()
        if trip.batches.exists() or trip.bookings.exists():
            return Response(
                {
                    "error": "Cannot delete a trip that has batches or bookings. Archive or unpublish it instead."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )
        record_audit(
            actor=request.user,
            action=AuditLog.Action.DELETE,
            model_name="Trip",
            object_id=trip.id,
            object_repr=trip.title,
            request=request,
        )
        return super().destroy(request, *args, **kwargs)

    @action(detail=True, methods=["post"])
    def set_status(self, request, pk=None):
        trip = self.get_object()
        new_status = request.data.get("status")
        if new_status not in Trip.Status.values:
            return Response(
                {"error": f"Invalid status. Choices: {Trip.Status.values}"},
                status=status.HTTP_400_BAD_REQUEST,
            )
        old_status = trip.status
        trip.status = new_status
        trip.save(update_fields=["status", "updated_at"])
        record_audit(
            actor=request.user,
            action=AuditLog.Action.STATUS_CHANGE,
            model_name="Trip",
            object_id=trip.id,
            object_repr=trip.title,
            changes={"from": old_status, "to": new_status},
            request=request,
        )
        return Response(TripSerializer(trip, context={"request": request}).data)


class TripImageViewSet(viewsets.ModelViewSet):
    queryset = TripImage.objects.select_related("trip")
    serializer_class = TripImageSerializer
    permission_classes = [IsOwnerOrStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ["trip", "is_cover"]


class GalleryImageViewSet(viewsets.ModelViewSet):
    queryset = GalleryImage.objects.all()
    serializer_class = GalleryImageSerializer
    permission_classes = [IsOwnerOrStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ["is_published", "aspect"]
    search_fields = ["title", "environment"]


class FAQViewSet(viewsets.ModelViewSet):
    queryset = FAQ.objects.all()
    serializer_class = FAQSerializer
    permission_classes = [IsOwnerOrStaff]
    filterset_fields = ["is_published", "category"]
    search_fields = ["question", "answer"]


class WebsiteContentViewSet(viewsets.ModelViewSet):
    queryset = WebsiteContent.objects.all()
    serializer_class = WebsiteContentSerializer
    permission_classes = [IsOwner]

    def perform_create(self, serializer):
        serializer.save(updated_by=self.request.user)

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user)


# ---- Strict Public Website APIs (Published Content Only) ----


class PublicTripListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicTripSerializer
    filterset_fields = ["category__slug", "difficulty", "is_featured"]
    search_fields = ["title", "destination", "region"]

    def get_queryset(self):
        return (
            Trip.objects.filter(status=Trip.Status.PUBLISHED)
            .select_related("category")
            .prefetch_related("images", "batches")
        )


class PublicTripDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = PublicTripSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Trip.objects.filter(status=Trip.Status.PUBLISHED)
            .select_related("category")
            .prefetch_related("images", "batches")
        )


class PublicGalleryListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = GalleryImageSerializer

    def get_queryset(self):
        return GalleryImage.objects.filter(is_published=True)


class PublicFAQListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = FAQSerializer

    def get_queryset(self):
        return FAQ.objects.filter(is_published=True)


class PublicContentListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = WebsiteContentSerializer

    def get_queryset(self):
        return WebsiteContent.objects.filter(is_published=True)
