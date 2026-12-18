import os
from django.core.management.base import BaseCommand
from core.models import BusinessSetting, User
from trips.models import TripCategory


class Command(BaseCommand):
    help = "Creates the initial OWNER user from env vars without seeding fake business records."

    def handle(self, *args, **options):
        email = (os.getenv("INITIAL_OWNER_EMAIL") or "").strip()
        password = os.getenv("INITIAL_OWNER_PASSWORD") or ""
        first_name = (os.getenv("INITIAL_OWNER_FIRST_NAME") or "Karwaan").strip()
        last_name = (os.getenv("INITIAL_OWNER_LAST_NAME") or "Owner").strip()

        BusinessSetting.objects.get_or_create(
            id=1, defaults={"company_name": "Karwaan Escapes"}
        )

        if os.getenv("SEED_BASE_CATEGORIES", "True").lower() == "true":
            base_categories = [
                ("Fort Treks", "fort-treks", 1),
                ("Mountain Treks", "mountain-treks", 2),
                ("Camping", "camping", 3),
                ("Adventure Experiences", "adventure-experiences", 4),
                ("Weekend Getaways", "weekend-getaways", 5),
            ]
            for name, slug, order in base_categories:
                TripCategory.objects.get_or_create(
                    slug=slug, defaults={"name": name, "sort_order": order}
                )

        if not email or not password:
            self.stdout.write(
                "INITIAL_OWNER_EMAIL / INITIAL_OWNER_PASSWORD not set; skipping initial owner creation."
            )
            return

        if User.objects.filter(role=User.Role.OWNER).exists():
            self.stdout.write("An OWNER account already exists; skipping creation.")
            return

        user = User(
            username=email,
            email=email,
            first_name=first_name,
            last_name=last_name,
            role=User.Role.OWNER,
            is_staff=True,
            is_superuser=True,
        )
        user.set_password(password)
        user.save()
        self.stdout.write("Initial OWNER account ensured.")
