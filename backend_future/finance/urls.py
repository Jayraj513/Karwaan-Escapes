from django.urls import include, path
from rest_framework.routers import DefaultRouter
from finance.views import (
    DashboardAnalyticsView,
    ExpenseViewSet,
    PaymentViewSet,
    ReportsView,
)

router = DefaultRouter()
router.register("payments", PaymentViewSet, basename="payment")
router.register("expenses", ExpenseViewSet, basename="expense")

urlpatterns = [
    path("dashboard/", DashboardAnalyticsView.as_view(), name="dashboard-analytics"),
    path("reports/", ReportsView.as_view(), name="reports"),
    path("", include(router.urls)),
]
