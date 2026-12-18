from django.urls import include, path
from rest_framework.routers import DefaultRouter
from operations.views import (
    BatchViewSet,
    BookingViewSet,
    CustomerViewSet,
    EnquiryViewSet,
    PublicEnquirySubmitView,
)

router = DefaultRouter()
router.register("batches", BatchViewSet, basename="batch")
router.register("customers", CustomerViewSet, basename="customer")
router.register("bookings", BookingViewSet, basename="booking")
router.register("enquiries", EnquiryViewSet, basename="enquiry")

urlpatterns = [
    path("public/enquiries/", PublicEnquirySubmitView.as_view(), name="public-enquiry-submit"),
    path("", include(router.urls)),
]
