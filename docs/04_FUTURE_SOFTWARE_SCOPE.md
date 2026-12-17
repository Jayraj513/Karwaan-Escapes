# Future Booking & Operations Software

This is a phased future scope, not a requirement to build everything in the first website demo.

## Initial admin needs
- Secure owner login.
- Add/edit/publish trips.
- Add/edit batches.
- View enquiries.
- Update enquiry status.
- Export enquiry list where appropriate.

## Later modules
- Staff accounts and permissions.
- Customer profiles.
- Booking records and unique references.
- Traveller details.
- Seat capacity and availability.
- Manual payment recording.
- Online payment gateway and verified webhooks.
- Refund records.
- Trek leader profiles and batch assignments.
- Participant lists and attendance.
- Trip expenses.
- Revenue, outstanding payment and occupancy reports.
- Audit logs.

## Proposed future architecture
- Next.js public website and operations UI.
- Django REST Framework API.
- PostgreSQL database.
- Secure object storage for media.
- Payment provider selected by the business.
- Email / WhatsApp integrations after approval.

## Important booking safeguards
- Use database transactions and row locking for seat allocation.
- Do not trust client-side payment success.
- Verify gateway payment server-side.
- Make webhook processing idempotent.
- Keep payment and refund records auditable.
- Restrict trek leader data access to assigned trips.
