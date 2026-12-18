from datetime import date, timedelta
from decimal import Decimal
from django.core.exceptions import ValidationError
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from core.models import User
from finance.analytics import build_dashboard_payload
from finance.models import Expense, Payment
from finance.views import sync_booking_payment_state
from leaders.models import LeaderAssignment, TrekLeaderProfile
from operations.models import Batch, Booking, Customer, Enquiry
from operations.services import convert_enquiry_to_booking, create_booking_atomic
from trips.models import Trip, TripCategory


class KarwaanOperationsTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username="owner",
            email="owner@test.local",
            password="StrongPassword#123",
            first_name="Owner",
            last_name="Admin",
            role=User.Role.OWNER,
        )
        self.staff = User.objects.create_user(
            username="staff",
            email="staff@test.local",
            password="StrongPassword#123",
            first_name="Ops",
            last_name="Staff",
            role=User.Role.STAFF,
        )
        self.leader_user = User.objects.create_user(
            username="leader",
            email="leader@test.local",
            password="StrongPassword#123",
            first_name="Trail",
            last_name="Leader",
            role=User.Role.LEADER,
        )
        self.other_leader_user = User.objects.create_user(
            username="leader2",
            email="leader2@test.local",
            password="StrongPassword#123",
            first_name="Other",
            last_name="Leader",
            role=User.Role.LEADER,
        )
        self.leader = TrekLeaderProfile.objects.create(user=self.leader_user)
        self.other_leader = TrekLeaderProfile.objects.create(user=self.other_leader_user)

        self.cat = TripCategory.objects.create(name="Mountain Treks", slug="mountain-treks")
        self.pub_trip = Trip.objects.create(
            title="Published Ridge Trek",
            slug="published-ridge-trek",
            category=self.cat,
            destination="Sahyadri",
            price_per_person=Decimal("2000.00"),
            short_description="Published trip",
            status=Trip.Status.PUBLISHED,
        )
        self.draft_trip = Trip.objects.create(
            title="Secret Draft Trek",
            slug="secret-draft-trek",
            category=self.cat,
            destination="Konkan",
            price_per_person=Decimal("3000.00"),
            short_description="Draft trip",
            status=Trip.Status.DRAFT,
        )

        today = timezone.localdate()
        self.batch = Batch.objects.create(
            trip=self.pub_trip,
            batch_code="PUB-01",
            departure_date=today + timedelta(days=5),
            return_date=today + timedelta(days=6),
            meeting_point="Trailhead",
            max_capacity=4,
            assigned_leader=self.leader,
            status=Batch.Status.OPEN,
        )
        LeaderAssignment.objects.create(leader=self.leader, batch=self.batch)

        self.client = APIClient()

    def test_public_trips_hides_drafts_and_customer_data(self):
        res = self.client.get("/api/v1/public/trips/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in res.data["results"]]
        self.assertIn("published-ridge-trek", slugs)
        self.assertNotIn("secret-draft-trek", slugs)

        # Protected internal endpoints must reject anonymous callers
        self.assertEqual(self.client.get("/api/v1/customers/").status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.client.get("/api/v1/payments/").status_code, status.HTTP_401_UNAUTHORIZED)

    def test_role_based_access_control(self):
        # Staff cannot create users or read audit logs (Owner-only)
        self.client.force_authenticate(user=self.staff)
        self.assertEqual(self.client.get("/api/v1/users/").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(self.client.get("/api/v1/audit-logs/").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(self.client.get("/api/v1/dashboard/").status_code, status.HTTP_200_OK)

        # Leader cannot access customers, payments, or unassigned batches
        self.client.force_authenticate(user=self.other_leader_user)
        self.assertEqual(self.client.get("/api/v1/customers/").status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(self.client.get("/api/v1/reports/").status_code, status.HTTP_403_FORBIDDEN)
        res = self.client.get("/api/v1/leader-portal/batches/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data["results"]), 0)

        # Assigned leader sees assigned batch
        self.client.force_authenticate(user=self.leader_user)
        res_assigned = self.client.get("/api/v1/leader-portal/batches/")
        self.assertEqual(len(res_assigned.data["results"]), 1)

    def test_atomic_overbooking_prevention_and_capacity_sync(self):
        c1 = Customer.objects.create(full_name="Test A", phone="9999900001")
        booking = create_booking_atomic(
            customer=c1, batch_id=self.batch.id, participants_count=3, actor=self.staff
        )
        self.batch.refresh_from_db()
        self.assertEqual(self.batch.available_seats, 1)
        self.assertEqual(self.batch.status, Batch.Status.ALMOST_FULL)

        c2 = Customer.objects.create(full_name="Test B", phone="9999900002")
        with self.assertRaises(ValidationError):
            create_booking_atomic(
                customer=c2, batch_id=self.batch.id, participants_count=2, actor=self.staff
            )

        # Exact remaining seat fits and sets status to FULL
        create_booking_atomic(
            customer=c2, batch_id=self.batch.id, participants_count=1, actor=self.staff
        )
        self.batch.refresh_from_db()
        self.assertEqual(self.batch.available_seats, 0)
        self.assertEqual(self.batch.status, Batch.Status.FULL)
        self.assertEqual(booking.participants.count(), 1)

    def test_public_enquiry_and_conversion_workflow(self):
        res = self.client.post(
            "/api/v1/public/enquiries/",
            {
                "full_name": "Rohan Patil",
                "mobile_number": "+91 98111 22233",
                "email": "rohan@test.local",
                "interested_trip": "Published Ridge Trek",
                "number_of_travellers": 2,
                "preferred_date": "Next week",
                "message": "Please share batch meeting details.",
                "consent": True,
            },
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        enq = Enquiry.objects.get(reference_code=res.data["referenceId"])
        # Enquiry must NOT create a confirmed booking automatically
        self.assertIsNone(enq.converted_booking)

        # Duplicate within 10 minutes should be flagged gracefully
        dup_res = self.client.post(
            "/api/v1/public/enquiries/",
            {
                "full_name": "Rohan Patil",
                "mobile_number": "+91 98111 22233",
                "interested_trip": "Published Ridge Trek",
                "number_of_travellers": 2,
                "message": "Duplicate send.",
                "consent": True,
            },
            format="json",
        )
        self.assertEqual(dup_res.status_code, status.HTTP_200_OK)
        self.assertTrue(dup_res.data.get("duplicate"))

        # Staff converts enquiry into booking
        self.client.force_authenticate(user=self.staff)
        conv_res = self.client.post(
            f"/api/v1/enquiries/{enq.id}/convert/",
            {"batch": self.batch.id},
            format="json",
        )
        self.assertEqual(conv_res.status_code, status.HTTP_201_CREATED)
        enq.refresh_from_db()
        self.assertEqual(enq.status, Enquiry.Status.CONVERTED)

    def test_payment_verification_and_profit_calculations(self):
        c = Customer.objects.create(full_name="Finance Test", phone="9999900009")
        booking = create_booking_atomic(
            customer=c, batch_id=self.batch.id, participants_count=2, actor=self.owner
        )
        # Submitted payment must NOT count toward revenue yet
        pay = Payment.objects.create(
            booking=booking,
            customer=c,
            amount=Decimal("4000.00"),
            method=Payment.Method.UPI,
            status=Payment.Status.SUBMITTED,
        )
        exp_pending = Expense.objects.create(
            trip=self.pub_trip,
            batch=self.batch,
            category=Expense.Category.FOOD,
            amount=Decimal("500.00"),
            paid_by="Leader",
            approval_status=Expense.ApprovalStatus.PENDING,
        )
        exp_approved = Expense.objects.create(
            trip=self.pub_trip,
            batch=self.batch,
            category=Expense.Category.TRANSPORT,
            amount=Decimal("1200.00"),
            paid_by="Ops",
            approval_status=Expense.ApprovalStatus.APPROVED,
        )

        dash_before = build_dashboard_payload()
        self.assertEqual(dash_before["kpis"]["total_revenue"], 0.0)
        self.assertEqual(dash_before["kpis"]["total_booking_value"], 4000.0)
        self.assertEqual(dash_before["kpis"]["total_expenses"], 1200.0)
        self.assertEqual(dash_before["kpis"]["estimated_profit"], -1200.0)

        # Verify payment via API
        self.client.force_authenticate(user=self.owner)
        ver_res = self.client.post(f"/api/v1/payments/{pay.id}/verify/")
        self.assertEqual(ver_res.status_code, status.HTTP_200_OK)
        booking.refresh_from_db()
        self.assertEqual(booking.status, Booking.Status.CONFIRMED)
        self.assertEqual(booking.payment_status, Booking.PaymentStatus.PAID)

        # Approve pending expense via API
        self.client.post(f"/api/v1/expenses/{exp_pending.id}/approve/")

        dash_after = build_dashboard_payload()
        self.assertEqual(dash_after["kpis"]["total_revenue"], 4000.0)
        self.assertEqual(dash_after["kpis"]["total_expenses"], 1700.0)
        self.assertEqual(dash_after["kpis"]["estimated_profit"], 2300.0)

        # CSV & XLSX export check
        csv_res = self.client.get("/api/v1/reports/?type=bookings&export_format=csv")
        self.assertEqual(csv_res.status_code, status.HTTP_200_OK)
        self.assertIn("text/csv", csv_res["Content-Type"])

        xlsx_res = self.client.get("/api/v1/reports/?type=pnl&export_format=xlsx")
        self.assertEqual(xlsx_res.status_code, status.HTTP_200_OK)
        self.assertIn("spreadsheetml", xlsx_res["Content-Type"])

    def test_trip_dates_validation_and_duration_calculation(self):
        self.client.force_authenticate(user=self.owner)

        # Valid trip with dates automatically derives duration
        create_res = self.client.post(
            "/api/v1/trips/",
            {
                "title": "Kalsubai Monsoon Summit",
                "slug": "kalsubai-monsoon-summit",
                "category": self.cat.id,
                "destination": "Igatpuri",
                "start_date": "2026-12-26",
                "end_date": "2026-12-27",
                "booking_open_date": "2026-12-10",
                "booking_close_date": "2026-12-25",
                "price_per_person": "1899.00",
                "short_description": "Guided night ascent to Maharashtra's highest peak.",
                "status": "PUBLISHED",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_res.data["start_date"], "2026-12-26")
        self.assertEqual(create_res.data["end_date"], "2026-12-27")
        self.assertEqual(create_res.data["duration_days"], 2)
        self.assertEqual(create_res.data["duration_label"], "2 Days / 1 Night")

        # End Date earlier than Start Date must fail
        bad_end = self.client.post(
            "/api/v1/trips/",
            {
                "title": "Invalid Range Trip",
                "slug": "invalid-range-trip",
                "category": self.cat.id,
                "destination": "Pune",
                "start_date": "2026-12-28",
                "end_date": "2026-12-26",
                "short_description": "Invalid",
            },
            format="json",
        )
        self.assertEqual(bad_end.status_code, status.HTTP_400_BAD_REQUEST)

        # Booking close earlier than booking open must fail
        bad_booking = self.client.patch(
            f"/api/v1/trips/{create_res.data['id']}/",
            {
                "booking_open_date": "2026-12-20",
                "booking_close_date": "2026-12-15",
            },
            format="json",
        )
        self.assertEqual(bad_booking.status_code, status.HTTP_400_BAD_REQUEST)

        # Editing existing legacy trip with new dates updates duration cleanly
        patch_res = self.client.patch(
            f"/api/v1/trips/{self.pub_trip.id}/",
            {
                "start_date": "2027-01-10",
                "end_date": "2027-01-12",
            },
            format="json",
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_res.data["duration_days"], 3)
        self.assertEqual(patch_res.data["duration_label"], "3 Days / 2 Nights")
