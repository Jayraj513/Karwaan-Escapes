from datetime import date, timedelta
from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils import timezone

from core.models import BusinessSetting, Notification, User
from finance.models import Expense, Payment
from finance.views import sync_booking_payment_state
from leaders.models import BatchAttendance, LeaderAssignment, TrekLeaderProfile
from operations.models import Batch, Booking, Customer, Enquiry
from operations.services import create_booking_atomic
from trips.models import FAQ, GalleryImage, Trip, TripCategory, WebsiteContent


class Command(BaseCommand):
    help = "Seeds local development demo accounts, categories, and sample operational data."

    def handle(self, *args, **options):
        self.stdout.write("Seeding Karwaan Operations local dev environment...")

        # 1. Roles & Users (Local Dev Only)
        owner, _ = User.objects.get_or_create(
            username="owner@karwaan.local",
            defaults={
                "email": "owner@karwaan.local",
                "first_name": "Karwaan",
                "last_name": "Owner (Dev)",
                "role": User.Role.OWNER,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        owner.set_password("KarwaanOwner#2026")
        owner.save()

        staff, _ = User.objects.get_or_create(
            username="staff@karwaan.local",
            defaults={
                "email": "staff@karwaan.local",
                "first_name": "Ops",
                "last_name": "Coordinator (Dev)",
                "role": User.Role.STAFF,
                "department": "Bookings & CRM",
            },
        )
        staff.set_password("KarwaanStaff#2026")
        staff.save()

        leader_user, _ = User.objects.get_or_create(
            username="leader@karwaan.local",
            defaults={
                "email": "leader@karwaan.local",
                "first_name": "Trail",
                "last_name": "Leader (Dev)",
                "role": User.Role.LEADER,
                "department": "Field Operations",
            },
        )
        leader_user.set_password("KarwaanLeader#2026")
        leader_user.save()

        leader_profile, _ = TrekLeaderProfile.objects.get_or_create(
            user=leader_user,
            defaults={
                "specialization": "Sahyadri Ridge & Fort Treks",
                "experience_years": 4,
                "is_available": True,
                "bio": "Local dev test trek leader profile.",
            },
        )

        BusinessSetting.objects.get_or_create(
            id=1,
            defaults={
                "company_name": "Karwaan Escapes",
                "currency": "INR",
                "razorpay_enabled": False,
                "notifications_enabled": False,
                "updated_by": owner,
            },
        )

        # 2. Trip Categories
        categories_spec = [
            ("Fort Treks", "fort-treks", "Historic Sahyadri hill forts and stone staircases.", 1),
            ("Mountain Treks", "mountain-treks", "High-ridge cloud traverses and mountain passes.", 2),
            ("Camping", "camping", "Overnight wilderness camps under tall canopies.", 3),
            ("Adventure Experiences", "adventure-experiences", "Multi-activity outdoor group expeditions.", 4),
            ("Weekend Getaways", "weekend-getaways", "Short coastal and highland escapes.", 5),
        ]
        cats = {}
        for name, slug, desc, order in categories_spec:
            cat, _ = TripCategory.objects.get_or_create(
                slug=slug, defaults={"name": name, "description": desc, "sort_order": order}
            )
            cats[slug] = cat

        # 3. Sample Trips (clearly marked DEV DEMO)
        trip1, _ = Trip.objects.get_or_create(
            slug="sahyadri-ridge-traverse-demo",
            defaults={
                "title": "Sahyadri Cloud-Ridge Traverse (Demo)",
                "category": cats["mountain-treks"],
                "destination": "Western Ghats Ridge Sector",
                "region": "Sahyadri Range",
                "difficulty": Trip.Difficulty.MODERATE,
                "duration_days": 2,
                "duration_label": "2 Days / 1 Night",
                "price_per_person": Decimal("2499.00"),
                "default_capacity": 20,
                "short_description": "Illustrative ridge-walk itinerary across basalt escarpments and misty valleys.",
                "long_description": "Dev sample trip template connected to Karwaan Operations.",
                "highlights": ["Basalt ridge ascent", "Forest trail approach", "Sunrise viewpoint"],
                "itinerary": [
                    {"day": "Day 01", "title": "Base Arrival & Ascent", "summary": "Trail briefing and ascent to ridge camp."},
                    {"day": "Day 02", "title": "Sunrise Traverse & Descent", "summary": "Early ridge walk and valley descent."},
                ],
                "inclusions": ["Trek coordination", "Local trail meals"],
                "exclusions": ["Personal travel to base point"],
                "things_to_carry": ["Hiking shoes", "2L water", "Rain shell"],
                "is_featured": True,
                "status": Trip.Status.PUBLISHED,
                "created_by": owner,
            },
        )

        trip2, _ = Trip.objects.get_or_create(
            slug="konkan-headland-coastal-escape-demo",
            defaults={
                "title": "Konkan Headland & Quiet Cove Escape (Demo)",
                "category": cats["weekend-getaways"],
                "destination": "Konkan Coastline",
                "region": "Konkan Belt",
                "difficulty": Trip.Difficulty.EASY,
                "duration_days": 3,
                "duration_label": "3 Days / 2 Nights",
                "price_per_person": Decimal("4999.00"),
                "default_capacity": 16,
                "short_description": "Coastal headland walks and calm Arabian Sea horizons.",
                "long_description": "Dev sample coastal route template.",
                "highlights": ["Cliffside walks", "Quiet coves", "Golden hour views"],
                "is_featured": True,
                "status": Trip.Status.PUBLISHED,
                "created_by": owner,
            },
        )

        Trip.objects.get_or_create(
            slug="evergreen-wilderness-camp-draft",
            defaults={
                "title": "Evergreen Canopy Camp (Internal Draft)",
                "category": cats["camping"],
                "destination": "Highland Forest Clearing",
                "region": "Western Ghats",
                "difficulty": Trip.Difficulty.EASY,
                "duration_days": 2,
                "duration_label": "2 Days / 1 Night",
                "price_per_person": Decimal("3200.00"),
                "default_capacity": 15,
                "short_description": "Draft camp entry not yet published to public website.",
                "status": Trip.Status.DRAFT,
                "created_by": owner,
            },
        )

        # 4. Batches
        today = timezone.localdate()
        batch1, _ = Batch.objects.get_or_create(
            batch_code="SAHYADRI-DEV-01",
            defaults={
                "trip": trip1,
                "departure_date": today + timedelta(days=12),
                "return_date": today + timedelta(days=13),
                "reporting_time": "05:45 AM",
                "meeting_point": "Base Village Trailhead (Demo)",
                "max_capacity": 20,
                "assigned_leader": leader_profile,
                "booking_deadline": today + timedelta(days=10),
                "status": Batch.Status.OPEN,
            },
        )
        LeaderAssignment.objects.get_or_create(
            leader=leader_profile,
            batch=batch1,
            defaults={"role_title": "Lead Trek Coordinator", "assigned_by": owner},
        )

        batch2, _ = Batch.objects.get_or_create(
            batch_code="KONKAN-DEV-01",
            defaults={
                "trip": trip2,
                "departure_date": today + timedelta(days=24),
                "return_date": today + timedelta(days=26),
                "reporting_time": "07:00 AM",
                "meeting_point": "Konkan Base Hub (Demo)",
                "max_capacity": 16,
                "booking_deadline": today + timedelta(days=21),
                "status": Batch.Status.OPEN,
            },
        )

        # 5. Sample Dev Customers, Bookings, Payments, Expenses, Enquiries
        if not Customer.objects.exists():
            c1 = Customer.objects.create(
                full_name="Test Traveller One (Demo)",
                phone="+91 90000 00001",
                email="demo1@karwaan.local",
                city="Pune",
            )
            c2 = Customer.objects.create(
                full_name="Test Traveller Two (Demo)",
                phone="+91 90000 00002",
                email="demo2@karwaan.local",
                city="Mumbai",
            )
            b1 = create_booking_atomic(
                customer=c1,
                batch_id=batch1.id,
                participants_count=2,
                source=Booking.Source.MANUAL,
                internal_notes="Dev sample confirmed booking.",
                actor=staff,
            )
            p1 = Payment.objects.create(
                booking=b1,
                customer=c1,
                amount=Decimal("4998.00"),
                payment_date=today - timedelta(days=2),
                method=Payment.Method.UPI,
                transaction_reference="DEMO-UPI-1001",
                status=Payment.Status.VERIFIED,
                recorded_by=staff,
                verified_by=owner,
                verified_at=timezone.now(),
            )
            sync_booking_payment_state(b1)

            b2 = create_booking_atomic(
                customer=c2,
                batch_id=batch2.id,
                participants_count=1,
                source=Booking.Source.WEBSITE,
                internal_notes="Dev sample pending verification payment.",
                actor=staff,
            )
            Payment.objects.create(
                booking=b2,
                customer=c2,
                amount=Decimal("2000.00"),
                payment_date=today - timedelta(days=1),
                method=Payment.Method.BANK_TRANSFER,
                transaction_reference="DEMO-NEFT-2001",
                status=Payment.Status.SUBMITTED,
                recorded_by=staff,
            )

            Expense.objects.create(
                trip=trip1,
                batch=batch1,
                category=Expense.Category.TRANSPORT,
                amount=Decimal("1800.00"),
                expense_date=today - timedelta(days=1),
                paid_by="Karwaan Ops",
                description="Demo transport advance",
                approval_status=Expense.ApprovalStatus.APPROVED,
                submitted_by=leader_user,
                approved_by=owner,
                approved_at=timezone.now(),
            )
            Expense.objects.create(
                trip=trip1,
                batch=batch1,
                category=Expense.Category.FOOD,
                amount=Decimal("950.00"),
                expense_date=today,
                paid_by="Trail Leader",
                description="Demo trail snacks pending approval",
                approval_status=Expense.ApprovalStatus.PENDING,
                submitted_by=leader_user,
            )

            Enquiry.objects.create(
                customer_name="Sample Website Enquirer",
                email="enquirer@karwaan.local",
                phone="+91 90000 00003",
                interested_trip=trip1,
                interested_trip_name=trip1.title,
                participant_count=3,
                preferred_date="Next weekend batch",
                message="Demo enquiry from website preview.",
                source=Enquiry.Source.WEBSITE,
                assigned_staff=staff,
                status=Enquiry.Status.NEW,
            )

            for part in b1.participants.all():
                BatchAttendance.objects.get_or_create(
                    participant=part,
                    defaults={"batch": batch1, "status": BatchAttendance.Status.PENDING},
                )

            Notification.objects.get_or_create(
                event_type=Notification.EventType.NEW_ENQUIRY,
                title="Welcome to Karwaan Operations",
                defaults={
                    "message": "Local development seed data is active.",
                    "target_role": User.Role.OWNER,
                },
            )

        # 6. CMS Samples
        FAQ.objects.get_or_create(
            question="How are seats confirmed for a batch?",
            defaults={
                "category": "Bookings",
                "answer": "Seats are confirmed after payment verification by our operations team.",
                "is_published": True,
                "sort_order": 1,
            },
        )
        GalleryImage.objects.get_or_create(
            title="Dawn Over the Escarpment (CMS)",
            defaults={
                "environment": "Sahyadri Ridgelines",
                "image_url": "/images/demo/hero-sahyadri.jpg",
                "alt_text": "Misty Sahyadri mountain peaks at dawn",
                "aspect": GalleryImage.Aspect.WIDE,
                "is_published": True,
                "sort_order": 1,
            },
        )
        WebsiteContent.objects.get_or_create(
            key="hero-banner",
            defaults={
                "title": "Walk Beyond the Familiar.",
                "subtitle": "Find your trail. Discover your people. Experience the journey.",
                "is_published": True,
                "updated_by": owner,
            },
        )

        self.stdout.write(self.style.SUCCESS("Seed complete."))
