from collections import defaultdict
from datetime import date, timedelta
from decimal import Decimal
from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone

from finance.models import Expense, Payment
from leaders.models import TrekLeaderProfile
from operations.models import Batch, Booking, Customer, Enquiry
from trips.models import Trip


def resolve_date_range(preset: str, date_from: str | None, date_to: str | None):
    today = timezone.localdate()
    p = (preset or "all").lower()

    if p == "today":
        return today, today
    if p == "7d":
        return today - timedelta(days=6), today
    if p == "30d":
        return today - timedelta(days=29), today
    if p == "this_month":
        return today.replace(day=1), today
    if p == "last_month":
        first_this = today.replace(day=1)
        last_prev = first_this - timedelta(days=1)
        return last_prev.replace(day=1), last_prev
    if p == "custom" and (date_from or date_to):
        start = date.fromisoformat(date_from) if date_from else None
        end = date.fromisoformat(date_to) if date_to else None
        return start, end
    return None, None


def build_dashboard_payload(preset: str = "all", date_from: str | None = None, date_to: str | None = None):
    start_date, end_date = resolve_date_range(preset, date_from, date_to)
    today = timezone.localdate()

    bookings_qs = Booking.objects.all()
    payments_qs = Payment.objects.all()
    expenses_qs = Expense.objects.all()
    enquiries_qs = Enquiry.objects.all()

    if start_date:
        bookings_qs = bookings_qs.filter(booking_date__gte=start_date)
        payments_qs = payments_qs.filter(payment_date__gte=start_date)
        expenses_qs = expenses_qs.filter(expense_date__gte=start_date)
        enquiries_qs = enquiries_qs.filter(created_at__date__gte=start_date)
    if end_date:
        bookings_qs = bookings_qs.filter(booking_date__lte=end_date)
        payments_qs = payments_qs.filter(payment_date__lte=end_date)
        expenses_qs = expenses_qs.filter(expense_date__lte=end_date)
        enquiries_qs = enquiries_qs.filter(created_at__date__lte=end_date)

    total_trips = Trip.objects.exclude(status=Trip.Status.ARCHIVED).count()
    upcoming_trips = (
        Batch.objects.filter(
            departure_date__gte=today,
            status__in=[Batch.Status.UPCOMING, Batch.Status.OPEN, Batch.Status.ALMOST_FULL],
        )
        .values("trip_id")
        .distinct()
        .count()
    )
    active_batches = Batch.objects.filter(
        departure_date__gte=today,
        status__in=[Batch.Status.UPCOMING, Batch.Status.OPEN, Batch.Status.ALMOST_FULL, Batch.Status.FULL],
    ).count()

    total_bookings = bookings_qs.count()
    confirmed_bookings = bookings_qs.filter(status__in=[Booking.Status.CONFIRMED, Booking.Status.COMPLETED]).count()
    pending_enquiries = enquiries_qs.filter(
        status__in=[Enquiry.Status.NEW, Enquiry.Status.CONTACTED, Enquiry.Status.FOLLOW_UP]
    ).count()
    total_customers = Customer.objects.count()

    # Financial metrics (Verified payments only for collected revenue!)
    collected_revenue = (
        payments_qs.filter(status=Payment.Status.VERIFIED).aggregate(s=Sum("amount"))["s"]
        or Decimal("0.00")
    )
    booking_value = (
        bookings_qs.filter(
            status__in=[Booking.Status.PENDING_PAYMENT, Booking.Status.CONFIRMED, Booking.Status.COMPLETED]
        ).aggregate(s=Sum("total_amount"))["s"]
        or Decimal("0.00")
    )
    approved_expenses = (
        expenses_qs.filter(approval_status=Expense.ApprovalStatus.APPROVED).aggregate(s=Sum("amount"))["s"]
        or Decimal("0.00")
    )

    outstanding_payments = Decimal("0.00")
    for b in bookings_qs.filter(
        status__in=[Booking.Status.PENDING_PAYMENT, Booking.Status.CONFIRMED, Booking.Status.COMPLETED]
    ).prefetch_related("payments"):
        outstanding_payments += Decimal(str(b.remaining_balance))

    estimated_profit = collected_revenue - approved_expenses

    # Recent sections
    recent_bookings = [
        {
            "id": b.id,
            "booking_reference": b.booking_reference,
            "customer_name": b.customer.full_name,
            "trip_title": b.trip.title,
            "participants_count": b.participants_count,
            "total_amount": float(b.total_amount),
            "amount_paid": float(b.amount_paid),
            "status": b.status,
            "booking_date": str(b.booking_date),
        }
        for b in bookings_qs.select_related("customer", "trip").prefetch_related("payments")[:6]
    ]

    recent_enquiries = [
        {
            "id": e.id,
            "reference_code": e.reference_code,
            "customer_name": e.customer_name,
            "phone": e.phone,
            "interested_trip_name": e.interested_trip_name,
            "participant_count": e.participant_count,
            "status": e.status,
            "created_at": e.created_at.isoformat(),
        }
        for e in enquiries_qs[:6]
    ]

    upcoming_schedule = [
        {
            "id": batch.id,
            "batch_code": batch.batch_code,
            "trip_title": batch.trip.title,
            "departure_date": str(batch.departure_date),
            "max_capacity": batch.max_capacity,
            "booked_seats": batch.booked_seats,
            "available_seats": batch.available_seats,
            "leader_name": batch.assigned_leader.user.full_name if batch.assigned_leader else "Unassigned",
            "status": batch.status,
        }
        for batch in Batch.objects.filter(departure_date__gte=today)
        .select_related("trip", "assigned_leader__user")
        .order_by("departure_date")[:6]
    ]

    popular_trips = [
        {
            "id": t["id"],
            "title": t["title"],
            "destination": t["destination"],
            "status": t["status"],
            "duration_label": t["duration_label"],
            "start_date": str(t["start_date"]) if t["start_date"] else None,
            "end_date": str(t["end_date"]) if t["end_date"] else None,
            "bookings_total": t["bookings_total"],
        }
        for t in Trip.objects.annotate(bookings_total=Count("bookings"))
        .order_by("-bookings_total")
        .values(
            "id",
            "title",
            "destination",
            "status",
            "duration_label",
            "start_date",
            "end_date",
            "bookings_total",
        )[:5]
    ]

    recent_payments = [
        {
            "id": p.id,
            "payment_reference": p.payment_reference,
            "customer_name": p.customer.full_name,
            "booking_reference": p.booking.booking_reference,
            "amount": float(p.amount),
            "method": p.method,
            "status": p.status,
            "payment_date": str(p.payment_date),
        }
        for p in payments_qs.select_related("customer", "booking")[:6]
    ]

    pending_approvals = {
        "payments_awaiting_verification": Payment.objects.filter(
            status__in=[Payment.Status.PENDING, Payment.Status.SUBMITTED]
        ).count(),
        "expenses_awaiting_approval": Expense.objects.filter(
            approval_status=Expense.ApprovalStatus.PENDING
        ).count(),
        "unassigned_upcoming_batches": Batch.objects.filter(
            departure_date__gte=today, assigned_leader__isnull=True
        ).exclude(status=Batch.Status.CANCELLED).count(),
    }

    # Charts
    rev_by_month = defaultdict(float)
    for row in (
        payments_qs.filter(status=Payment.Status.VERIFIED)
        .annotate(month=TruncMonth("payment_date"))
        .values("month")
        .annotate(total=Sum("amount"))
        .order_by("month")
    ):
        if row["month"]:
            rev_by_month[row["month"].strftime("%Y-%m")] = float(row["total"] or 0)

    exp_by_month = defaultdict(float)
    for row in (
        expenses_qs.filter(approval_status=Expense.ApprovalStatus.APPROVED)
        .annotate(month=TruncMonth("expense_date"))
        .values("month")
        .annotate(total=Sum("amount"))
        .order_by("month")
    ):
        if row["month"]:
            exp_by_month[row["month"].strftime("%Y-%m")] = float(row["total"] or 0)

    all_months = sorted(set(rev_by_month.keys()) | set(exp_by_month.keys()))
    monthly_revenue = [{"month": m, "value": rev_by_month[m]} for m in all_months]
    monthly_pnl = [
        {
            "month": m,
            "revenue": rev_by_month[m],
            "expenses": exp_by_month[m],
            "profit": round(rev_by_month[m] - exp_by_month[m], 2),
        }
        for m in all_months
    ]

    monthly_bookings = [
        {
            "month": row["month"].strftime("%Y-%m"),
            "count": row["count"],
        }
        for row in bookings_qs.annotate(month=TruncMonth("booking_date"))
        .values("month")
        .annotate(count=Count("id"))
        .order_by("month")
        if row["month"]
    ]

    trip_revenue = [
        {
            "trip": row["booking__trip__title"],
            "revenue": float(row["revenue"] or 0),
        }
        for row in payments_qs.filter(status=Payment.Status.VERIFIED)
        .values("booking__trip__title")
        .annotate(revenue=Sum("amount"))
        .order_by("-revenue")[:8]
    ]

    batch_occupancy = [
        {
            "batch": f"{b.trip.title[:18]} ({b.departure_date.strftime('%d %b')})",
            "booked": b.booked_seats,
            "capacity": b.max_capacity,
            "occupancy_pct": round((b.booked_seats / b.max_capacity) * 100, 1) if b.max_capacity else 0,
        }
        for b in Batch.objects.select_related("trip").order_by("departure_date")[:8]
    ]

    expense_breakdown = [
        {
            "category": row["category"],
            "amount": float(row["total"] or 0),
        }
        for row in expenses_qs.filter(approval_status=Expense.ApprovalStatus.APPROVED)
        .values("category")
        .annotate(total=Sum("amount"))
        .order_by("-total")
    ]

    enquiry_conversion = [
        {
            "status": row["status"],
            "count": row["count"],
        }
        for row in enquiries_qs.values("status").annotate(count=Count("id")).order_by("status")
    ]

    return {
        "kpis": {
            "total_trips": total_trips,
            "upcoming_trips": upcoming_trips,
            "active_batches": active_batches,
            "total_bookings": total_bookings,
            "confirmed_bookings": confirmed_bookings,
            "pending_enquiries": pending_enquiries,
            "total_customers": total_customers,
            "total_booking_value": float(booking_value),
            "total_revenue": float(collected_revenue),
            "outstanding_payments": float(outstanding_payments),
            "total_expenses": float(approved_expenses),
            "estimated_profit": float(estimated_profit),
        },
        "sections": {
            "recent_bookings": recent_bookings,
            "recent_enquiries": recent_enquiries,
            "upcoming_schedule": upcoming_schedule,
            "popular_trips": popular_trips,
            "recent_payments": recent_payments,
            "pending_approvals": pending_approvals,
        },
        "charts": {
            "monthly_revenue": monthly_revenue,
            "monthly_bookings": monthly_bookings,
            "trip_revenue": trip_revenue,
            "batch_occupancy": batch_occupancy,
            "expense_breakdown": expense_breakdown,
            "monthly_pnl": monthly_pnl,
            "enquiry_conversion": enquiry_conversion,
        },
    }


def generate_report_table(
    report_type: str,
    date_from: str | None = None,
    date_to: str | None = None,
    trip_id: str | None = None,
    batch_id: str | None = None,
):
    rt = report_type.lower()

    if rt == "bookings":
        qs = Booking.objects.select_related("customer", "trip", "batch").prefetch_related("payments")
        if date_from:
            qs = qs.filter(booking_date__gte=date_from)
        if date_to:
            qs = qs.filter(booking_date__lte=date_to)
        if trip_id:
            qs = qs.filter(trip_id=trip_id)
        if batch_id:
            qs = qs.filter(batch_id=batch_id)
        headers = ["Booking Ref", "Date", "Customer", "Trip", "Departure", "Seats", "Total", "Verified Paid", "Balance", "Status"]
        rows = [
            [
                b.booking_reference,
                str(b.booking_date),
                b.customer.full_name,
                b.trip.title,
                str(b.batch.departure_date),
                b.participants_count,
                float(b.total_amount),
                float(b.amount_paid),
                float(b.remaining_balance),
                b.status,
            ]
            for b in qs
        ]
        return "Booking Report", headers, rows

    if rt == "customers":
        headers = ["Customer", "Phone", "Email", "City", "Bookings", "Trips Attended", "Total Paid (INR)"]
        rows = [
            [
                c.full_name,
                c.phone,
                c.email,
                c.city,
                c.bookings.count(),
                c.bookings.filter(status__in=["CONFIRMED", "COMPLETED"]).count(),
                sum(float(b.amount_paid) for b in c.bookings.all()),
            ]
            for c in Customer.objects.prefetch_related("bookings__payments")
        ]
        return "Customer Report", headers, rows

    if rt == "trip_revenue":
        qs = Payment.objects.filter(status=Payment.Status.VERIFIED)
        if date_from:
            qs = qs.filter(payment_date__gte=date_from)
        if date_to:
            qs = qs.filter(payment_date__lte=date_to)
        if trip_id:
            qs = qs.filter(booking__trip_id=trip_id)
        headers = ["Trip", "Verified Payments", "Collected Revenue (INR)"]
        data = (
            qs.values("booking__trip__title")
            .annotate(count=Count("id"), total=Sum("amount"))
            .order_by("-total")
        )
        rows = [[r["booking__trip__title"], r["count"], float(r["total"] or 0)] for r in data]
        return "Trip-wise Revenue Report", headers, rows

    if rt == "batch_occupancy":
        qs = Batch.objects.select_related("trip", "assigned_leader__user")
        if trip_id:
            qs = qs.filter(trip_id=trip_id)
        if batch_id:
            qs = qs.filter(id=batch_id)
        headers = ["Batch Code", "Trip", "Departure", "Leader", "Capacity", "Booked", "Available", "Occupancy %", "Status"]
        rows = [
            [
                b.batch_code,
                b.trip.title,
                str(b.departure_date),
                b.assigned_leader.user.full_name if b.assigned_leader else "Unassigned",
                b.max_capacity,
                b.booked_seats,
                b.available_seats,
                round((b.booked_seats / b.max_capacity) * 100, 1) if b.max_capacity else 0,
                b.status,
            ]
            for b in qs
        ]
        return "Batch-wise Occupancy Report", headers, rows

    if rt == "payments":
        qs = Payment.objects.select_related("booking", "customer", "verified_by")
        if date_from:
            qs = qs.filter(payment_date__gte=date_from)
        if date_to:
            qs = qs.filter(payment_date__lte=date_to)
        if trip_id:
            qs = qs.filter(booking__trip_id=trip_id)
        headers = ["Payment Ref", "Date", "Booking Ref", "Customer", "Amount", "Method", "Txn Ref", "Status", "Verified By"]
        rows = [
            [
                p.payment_reference,
                str(p.payment_date),
                p.booking.booking_reference,
                p.customer.full_name,
                float(p.amount),
                p.method,
                p.transaction_reference,
                p.status,
                p.verified_by.full_name if p.verified_by else "-",
            ]
            for p in qs
        ]
        return "Payment Report", headers, rows

    if rt == "outstanding":
        qs = Booking.objects.filter(
            status__in=[Booking.Status.PENDING_PAYMENT, Booking.Status.CONFIRMED, Booking.Status.COMPLETED]
        ).select_related("customer", "trip", "batch").prefetch_related("payments")
        if trip_id:
            qs = qs.filter(trip_id=trip_id)
        headers = ["Booking Ref", "Customer", "Phone", "Trip", "Departure", "Total", "Verified Paid", "Balance Due"]
        rows = []
        for b in qs:
            bal = float(b.remaining_balance)
            if bal > 0:
                rows.append([
                    b.booking_reference,
                    b.customer.full_name,
                    b.customer.phone,
                    b.trip.title,
                    str(b.batch.departure_date),
                    float(b.total_amount),
                    float(b.amount_paid),
                    bal,
                ])
        return "Outstanding Balance Report", headers, rows

    if rt == "expenses":
        qs = Expense.objects.select_related("trip", "batch", "approved_by")
        if date_from:
            qs = qs.filter(expense_date__gte=date_from)
        if date_to:
            qs = qs.filter(expense_date__lte=date_to)
        if trip_id:
            qs = qs.filter(trip_id=trip_id)
        if batch_id:
            qs = qs.filter(batch_id=batch_id)
        headers = ["Expense Ref", "Date", "Trip", "Batch", "Category", "Paid By", "Amount", "Approval Status"]
        rows = [
            [
                e.expense_reference,
                str(e.expense_date),
                e.trip.title,
                e.batch.batch_code if e.batch else "-",
                e.category,
                e.paid_by,
                float(e.amount),
                e.approval_status,
            ]
            for e in qs
        ]
        return "Expense Report", headers, rows

    if rt == "pnl":
        payload = build_dashboard_payload("custom" if (date_from or date_to) else "all", date_from, date_to)
        headers = ["Month", "Verified Revenue (INR)", "Approved Expenses (INR)", "Estimated Profit (INR)"]
        rows = [[r["month"], r["revenue"], r["expenses"], r["profit"]] for r in payload["charts"]["monthly_pnl"]]
        return "Profit & Loss Report", headers, rows

    if rt == "leader_performance":
        headers = ["Leader Name", "Specialization", "Assigned Batches", "Completed Batches", "Reports Submitted"]
        rows = [
            [
                lp.user.full_name,
                lp.specialization,
                lp.assigned_batches.count(),
                lp.assigned_batches.filter(status=Batch.Status.COMPLETED).count(),
                lp.trek_reports.count(),
            ]
            for lp in TrekLeaderProfile.objects.select_related("user")
        ]
        return "Trek Leader Performance Report", headers, rows

    # enquiry_conversion
    qs = Enquiry.objects.all()
    if date_from:
        qs = qs.filter(created_at__date__gte=date_from)
    if date_to:
        qs = qs.filter(created_at__date__lte=date_to)
    total = qs.count()
    converted = qs.filter(status=Enquiry.Status.CONVERTED).count()
    headers = ["Status", "Count", "Share %"]
    rows = [
        [
            r["status"],
            r["count"],
            round((r["count"] / total) * 100, 1) if total else 0,
        ]
        for r in qs.values("status").annotate(count=Count("id")).order_by("status")
    ]
    rows.append(["TOTAL CONVERTED", converted, round((converted / total) * 100, 1) if total else 0])
    return "Enquiry Conversion Report", headers, rows
