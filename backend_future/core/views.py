from django.db.models import Q
from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from core.audit import record_audit
from core.models import AuditLog, BusinessSetting, Notification, User
from core.permissions import IsOwner, IsOwnerStaffOrLeader
from core.serializers import (
    AuditLogSerializer,
    BusinessSettingSerializer,
    ChangePasswordSerializer,
    NotificationSerializer,
    UserCreateUpdateSerializer,
    UserSerializer,
)


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class LoginView(TokenObtainPairView):
    permission_classes = [AllowAny]
    serializer_class = CustomTokenObtainPairSerializer

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            user_data = response.data.get("user", {})
            record_audit(
                action=AuditLog.Action.LOGIN,
                model_name="User",
                object_id=user_data.get("id", ""),
                object_repr=user_data.get("email", ""),
                request=request,
            )
        return response


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        refresh = request.data.get("refresh")
        if refresh:
            try:
                token = RefreshToken(refresh)
                token.blacklist()
            except Exception:
                pass
        return Response({"detail": "Logged out successfully."})


class MeView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        if not request.user.check_password(
            serializer.validated_data["current_password"]
        ):
            return Response(
                {"error": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save(update_fields=["password"])
        return Response({"detail": "Password updated successfully."})


class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok", "service": "karwaan-operations-api"})


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    permission_classes = [IsOwner]
    search_fields = ["username", "email", "first_name", "last_name", "phone"]
    filterset_fields = ["role", "is_active"]

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return UserCreateUpdateSerializer
        return UserSerializer

    def perform_create(self, serializer):
        user = serializer.save()
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.CREATE,
            model_name="User",
            object_id=user.id,
            object_repr=user.email,
            changes={"role": user.role},
            request=self.request,
        )

    def perform_update(self, serializer):
        user = serializer.save()
        record_audit(
            actor=self.request.user,
            action=AuditLog.Action.UPDATE,
            model_name="User",
            object_id=user.id,
            object_repr=user.email,
            changes={"role": user.role, "is_active": user.is_active},
            request=self.request,
        )


class BusinessSettingView(APIView):
    permission_classes = [IsOwner]

    def get(self, request):
        obj, _ = BusinessSetting.objects.get_or_create(id=1)
        return Response(BusinessSettingSerializer(obj).data)

    def patch(self, request):
        obj, _ = BusinessSetting.objects.get_or_create(id=1)
        serializer = BusinessSettingSerializer(obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(updated_by=request.user)
        record_audit(
            actor=request.user,
            action=AuditLog.Action.UPDATE,
            model_name="BusinessSetting",
            object_id=obj.id,
            object_repr=obj.company_name,
            changes=request.data,
            request=request,
        )
        return Response(serializer.data)


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [IsOwnerStaffOrLeader]
    filterset_fields = ["is_read", "event_type"]

    def get_queryset(self):
        user = self.request.user
        return Notification.objects.filter(
            Q(recipient=user) | Q(recipient__isnull=True, target_role=user.role)
        )

    @action(detail=True, methods=["post"])
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save(update_fields=["is_read"])
        return Response(NotificationSerializer(notif).data)

    @action(detail=False, methods=["post"])
    def mark_all_read(self, request):
        self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({"detail": "All notifications marked as read."})


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsOwner]
    search_fields = ["actor_email", "model_name", "object_repr", "action"]
    filterset_fields = ["action", "model_name"]
