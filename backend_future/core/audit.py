from core.models import AuditLog, Notification


def get_client_ip(request) -> str | None:
    if not request:
        return None
    xff = request.META.get("HTTP_X_FORWARDED_FOR")
    if xff:
        return xff.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")


def record_audit(
    *,
    actor=None,
    action: str,
    model_name: str,
    object_id: str | int = "",
    object_repr: str = "",
    changes: dict | None = None,
    request=None,
):
    AuditLog.objects.create(
        actor=actor if (actor and getattr(actor, "is_authenticated", False)) else None,
        actor_email=getattr(actor, "email", "") if actor else "",
        action=action,
        model_name=model_name,
        object_id=str(object_id or ""),
        object_repr=str(object_repr or "")[:200],
        changes=changes or {},
        ip_address=get_client_ip(request),
    )


def create_notification(
    *,
    event_type: str,
    title: str,
    message: str,
    recipient=None,
    target_role: str = "",
    related_model: str = "",
    related_id: str | int = "",
):
    return Notification.objects.create(
        recipient=recipient,
        target_role=target_role,
        event_type=event_type,
        title=title[:160],
        message=message,
        related_model=related_model,
        related_id=str(related_id or ""),
    )
