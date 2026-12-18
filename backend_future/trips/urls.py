from django.urls import include, path
from rest_framework.routers import DefaultRouter
from trips.views import (
    FAQViewSet,
    GalleryImageViewSet,
    PublicContentListView,
    PublicFAQListView,
    PublicGalleryListView,
    PublicTripDetailView,
    PublicTripListView,
    TripCategoryViewSet,
    TripImageViewSet,
    TripViewSet,
    WebsiteContentViewSet,
)

router = DefaultRouter()
router.register("trip-categories", TripCategoryViewSet, basename="trip-category")
router.register("trips", TripViewSet, basename="trip")
router.register("trip-images", TripImageViewSet, basename="trip-image")
router.register("cms/gallery", GalleryImageViewSet, basename="cms-gallery")
router.register("cms/faqs", FAQViewSet, basename="cms-faq")
router.register("cms/content", WebsiteContentViewSet, basename="cms-content")

urlpatterns = [
    path("public/trips/", PublicTripListView.as_view(), name="public-trips"),
    path("public/trips/<slug:slug>/", PublicTripDetailView.as_view(), name="public-trip-detail"),
    path("public/gallery/", PublicGalleryListView.as_view(), name="public-gallery"),
    path("public/faqs/", PublicFAQListView.as_view(), name="public-faqs"),
    path("public/content/", PublicContentListView.as_view(), name="public-content"),
    path("", include(router.urls)),
]
