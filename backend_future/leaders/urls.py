from django.urls import include, path
from rest_framework.routers import DefaultRouter
from leaders.views import (
    LeaderAssignmentViewSet,
    LeaderPortalViewSet,
    TrekLeaderProfileViewSet,
)

router = DefaultRouter()
router.register("leaders", TrekLeaderProfileViewSet, basename="leader")
router.register("leader-assignments", LeaderAssignmentViewSet, basename="leader-assignment")
router.register("leader-portal/batches", LeaderPortalViewSet, basename="leader-portal-batch")

urlpatterns = [
    path("", include(router.urls)),
]
