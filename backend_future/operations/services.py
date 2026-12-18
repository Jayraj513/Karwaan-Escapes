from decimal import Decimal
from django.core.exceptions import ValidationError
from django.db import transaction

from core.audit import create_notification, record_audit
from core.models import AuditLog, Notification, User
from operations.models import Batch, Booking, Customer, Enquiry, Participant


ACTIVE_SEAT_STATUSES = ("PENDING_PAYMENT", "CONFIRMED", "COMPLETED")


@transaction.atomic
def create_booking_atomic(
    *,
    customer: Customer,
    batch_id: int,
    participants_count: int,
    total_amount: Decimal | None = None,
    status: str = Booking.Status.PENDING_PAYMENT,
    source: str = Booking.Source.MANUAL,
    internal_notes: str = "",
    participants_data: list[dict] | None = None,
    actor=None,
    request=None,
) -> Booking:
    if participants_count < 1:
        raise ValidationError("Participants count must be at least 1.")

    batch = Batch.objects.select_for_update().select_related("trip").get(id=batch_id)

    if batch.status in (Batch.Status.CANCELLED, Batch.Status.COMPLETED):
        raise ValidationError(
            f"Cannot create booking for a {batch.get_status_display().lower()} batch."
        )

    if status in ACTIVE_SEAT_STATUSES and batch.available_seats < participants_count:
        raise ValidationError(
            f"Insufficient seats: requested {participants_count}, available {batch.available_seats}."
        )

    computed_total = (
        total_amount
        if total_amount is not None
        else batch.trip.price_per_person * participants_count
    )

    booking = Booking.objects.create(
        customer=customer,
        trip=batch.trip,
        batch=batch,
        participants_count=participants_count,
        total_amount=computed_total,
        status=status,
        source=source,
        internal_notes=internal_notes,
        created_by=actor if (actor and getattr(actor, "is_authenticated", False)) else None,
    )

    if participants_data:
        for p in participants_data:
            Participant.objects.create(
                booking=booking,
                full_name=p.get("full_name", customer.full_name),
                age=p.get("age"),
                gender=p.get("gender", ""),
                phone=p.get("phone", ""),
                emergency_contact=p.get("emergency_contact", ""),
                medical_notes=p.get("medical_notes", ""),
            )
    else:
        Participant.objects.create(
            booking=booking,
            full_name=customer.full_name,
            phone=customer.phone,
        )

    batch.sync_capacity_status()

    record_audit(
        actor=actor,
        action=AuditLog.Action.CREATE,
        model_name="Booking",
        object_id=booking.id,
        object_repr=booking.booking_reference,
        changes={
            "batch_id": batch.id,
            "participants_count": participants_count,
            "total_amount": str(computed_total),
            "status": status,
        },
        request=request,
    )

    create_notification(
        event_type=Notification.EventType.NEW_BOOKING,
        title=f"New booking {booking.booking_reference}",
        message=f"{customer.full_name} booked {participants_count} seat(s) for {batch.trip.title}.",
        target_role=User.Role.OWNER,
        related_model="Booking",
        related_id=booking.id,
    )

    return booking


@transaction.atomic
def update_booking_atomic(
    *,
    booking_id: int,
    new_status: str | None = None,
    new_participants_count: int | None = None,
    new_total_amount: Decimal | None = None,
    internal_notes: str | None = None,
    actor=None,
    request=None,
) -> Booking:
    booking = Booking.objects.select_for_update().select_related("batch").get(id=booking_id)
    batch = Batch.objects.select_for_update().get(id=booking.batch_id)

    old_status = booking.status
    old_count = booking.participants_count

    target_status = new_status or old_status
    target_count = new_participants_count if new_participants_count is not None else old_count

    if target_count < 1:
        raise ValidationError("Participants count must be at least 1.")

    # Calculate net additional seats required
    old_seat_usage = old_count if old_status in ACTIVE_SEAT_STATUSES else 0
    new_seat_usage = target_count if target_status in ACTIVE_SEAT_STATUSES else 0
    delta_seats = new_seat_usage - old_seat_usage

    if delta_seats > 0 and batch.available_seats < delta_seats:
        raise ValidationError(
            f"Cannot allocate {delta_seats} additional seat(s); only {batch.available_seats} available."
        )

    booking.status = target_status
    booking.participants_count = target_count
    if new_total_amount is not None:
        booking.total_amount = new_total_amount
    if internal_notes is not None:
        booking.internal_notes = internal_notes
    booking.save()

    batch.sync_capacity_status()

    record_audit(
        actor=actor,
        action=AuditLog.Action.UPDATE,
        model_name="Booking",
        object_id=booking.id,
        object_repr=booking.booking_reference,
        changes={
            "from_status": old_status,
            "to_status": target_status,
            "from_participants": old_count,
            "to_participants": target_count,
        },
        request=request,
    )
    return booking


@transaction.atomic
def convert_enquiry_to_booking(
    *,
    enquiry_id: int,
    batch_id: int,
    participants_count: int | None = None,
    total_amount: Decimal | None = None,
    city: str = "",
    internal_notes: str = "",
    actor=None,
    request=None,
) -> Booking:
    enquiry = Enquiry.objects.select_for_update().get(id=enquiry_id)
    if enquiry.converted_booking_id:
        raise ValidationError("This enquiry has already been converted into a booking.")

    customer, created = Customer.objects.get_or_create(
        phone=enquiry.phone,
        defaults={
            "full_name": enquiry.customer_name,
            "email": enquiry.email,
            "city": city,
        },
    )
    if not created and enquiry.email and not customer.email:
        customer.email = enquiry.email
        customer.save(update_fields=["email", "updated_at"])

    booking = create_booking_atomic(
        customer=customer,
        batch_id=batch_id,
        participants_count=participants_count or enquiry.participant_count,
        total_amount=total_amount,
        status=Booking.Status.PENDING_PAYMENT,
        source=Booking.Source.WEBSITE if enquiry.source == Enquiry.Source.WEBSITE else Booking.Source.MANUAL,
        internal_notes=internal_notes or f"Converted from {enquiry.reference_code}. {enquiry.message}",
        actor=actor,
        request=request,
    )

    enquiry.status = Enquiry.Status.CONVERTED
    enquiry.converted_booking = booking
    enquiry.save(update_fields=["status", "converted_booking", "updated_at"])

    record_audit(
        actor=actor,
        action=AuditLog.Action.CONVERT_ENQUIRY,
        model_name="Enquiry",
        object_id=enquiry.id,
        object_repr=enquiry.reference_code,
        changes={"booking_reference": booking.booking_reference},
        request=request,
    )
    return booking
