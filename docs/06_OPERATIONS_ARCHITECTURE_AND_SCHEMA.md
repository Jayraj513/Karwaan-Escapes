# Karwaan Operations — System Architecture, Database Schema & API Reference

## 1. Repository & Application Architecture

```text
Karwaan-Escapes/
├── apps/
│   ├── website/              # Public-facing Karwaan Escapes Next.js 16 showcase (port 3000)
│   └── operations/           # Internal Karwaan Operations Next.js 16 SaaS platform (port 3001)
├── backend_future/           # Django 5 + Django REST Framework API & PostgreSQL backend (port 8000)
├── content/
├── docs/
├── prompts/
└── references/
```

### Design Isolation & Safety Guarantees
- **Public website protection:** `apps/website/` stays independently deployable on Vercel (`Root Directory: apps/website`). When `NEXT_PUBLIC_OPERATIONS_API_URL` and `OPERATIONS_API_URL` are unset, the public website operates in standalone demo mode with zero dependency on the backend.
- **Public vs. internal API isolation:** Public routes under `/api/v1/public/*` expose only `PUBLISHED` trips, published gallery/FAQs/copy blocks, and a throttled (`10/minute`) `POST /api/v1/public/enquiries/` endpoint. Customer records, bookings, payments, expenses, internal notes, and user data are strictly excluded.
- **Role-Based Access Control (RBAC):** Server-side DRF permissions enforce three roles:
  - `OWNER`: Complete platform access including user/role CRUD, business settings, trip deletion checks, customer exports, audit logs, payments, and expense approvals.
  - `STAFF`: Trip/batch/booking/customer/enquiry operations, payment recording & verification, expense recording/approval, and reports (cannot edit Owner business settings, team roles, website copy blocks, or audit logs).
  - `LEADER`: Isolated to `/api/v1/leader-portal/*`, assigned batch workspaces, participant attendance, trek completion reports, completion photos, and expense submission (`PENDING`).

---

## 2. Entity-Relationship Diagram (PostgreSQL Schema)

```mermaid
erDiagram
    User ||--o| TrekLeaderProfile : has_profile
    User ||--o{ Enquiry : assigned_staff
    User ||--o{ Notification : receives
    User ||--o{ AuditLog : performs

    TripCategory ||--o{ Trip : classifies
    Trip ||--o{ TripImage : has_media
    Trip ||--o{ Batch : schedules
    Trip ||--o{ Booking : receives
    Trip ||--o{ Expense : incurs

    TrekLeaderProfile ||--o{ Batch : leads
    TrekLeaderProfile ||--o{ LeaderAssignment : assigned_to
    Batch ||--o{ LeaderAssignment : has_leaders
    Batch ||--o{ Booking : allocates_seats
    Batch ||--o{ BatchAttendance : tracks
    Batch ||--o| TrekReport : summarized_by
    Batch ||--o{ CompletionPhoto : documented_by
    Batch ||--o{ Expense : incurs

    Customer ||--o{ Booking : places
    Customer ||--o{ Payment : makes

    Enquiry ||--o{ FollowUp : logs
    Enquiry }o--o| Booking : converts_to

    Booking ||--o{ Participant : includes
    Booking ||--o{ Payment : receives
    Participant ||--o| BatchAttendance : marked_in
```

---

## 3. Core Business & Financial Rules

1. **Overbooking Prevention (`operations/services.py`):**
   - `Batch` computes `booked_seats` across bookings not in `("CANCELLED", "REFUNDED")`.
   - `create_booking_atomic`, `update_booking_atomic`, and `convert_enquiry_to_booking` lock the `Batch` row via `select_for_update()` inside `@transaction.atomic` before validating `participants_count <= available_seats`.
2. **Enquiry-to-Booking Workflow:**
   - Submitting `/api/v1/public/enquiries/` stores a `NEW` `Enquiry` with a unique `ENQ-YYYYMMDD-XXXX` reference and a 10-minute duplicate submission guard.
   - Converting an enquiry creates a `PENDING_PAYMENT` booking — never an immediately confirmed booking.
3. **Payment & Confirmation Math (`finance/views.py`):**
   - Manual payments (`UPI`, `BANK_TRANSFER`, `CASH`, `OTHER`) start as `SUBMITTED`.
   - Calling `POST /api/v1/payments/{id}/verify/` locks the payment and booking, transitions `payment.status` to `VERIFIED`, recalculates `amount_paid` (sum of verified payments only), updates `payment_status` (`UNPAID` / `PARTIAL` / `PAID`), and confirms a `PENDING_PAYMENT` booking once settled.
4. **Financial Calculations (`finance/analytics.py`):**
   - `Total Booking Value` = sum of `total_amount` across uncancelled bookings (shown separately).
   - `Total Collected Revenue` = sum of `VERIFIED` payments.
   - `Total Approved Expenses` = sum of `APPROVED` expenses.
   - `Estimated Profit` = `Total Collected Revenue − Total Approved Expenses`.

---

## 4. Versioned API Endpoints (`/api/v1/`)

| Domain | Endpoints | Auth / Role |
|---|---|---|
| Auth & Core | `POST /auth/login/`, `/auth/refresh/`, `/auth/logout/`, `GET\|PATCH /auth/me/`, `POST /auth/change-password/` | Public login / JWT |
| Admin & Audit | `CRUD /users/`, `GET\|PATCH /settings/`, `GET /audit-logs/` | `OWNER` |
| Notifications | `GET /notifications/`, `POST /notifications/{id}/mark_read/`, `POST /notifications/mark_all_read/` | Authenticated |
| Trips & CMS | `CRUD /trip-categories/`, `CRUD /trips/`, `POST /trips/{id}/set_status/`, `CRUD /trip-images/`, `CRUD /cms/gallery/`, `CRUD /cms/faqs/`, `CRUD /cms/content/` | `OWNER` / `STAFF` (`content`: `OWNER`) |
| Operations | `CRUD /batches/`, `CRUD /customers/`, `GET /customers/export/`, `CRUD /bookings/`, `POST /bookings/{id}/cancel/`, `POST /bookings/{id}/add_participant/`, `CRUD /enquiries/`, `POST /enquiries/{id}/add_follow_up/`, `POST /enquiries/{id}/convert/` | `OWNER` / `STAFF` (`customers/export`: `OWNER`) |
| Finance & Analytics | `CRUD /payments/`, `POST /payments/{id}/verify\|mark_failed\|refund/`, `CRUD /expenses/`, `POST /expenses/{id}/approve\|reject/`, `GET /dashboard/`, `GET /reports/` | `OWNER` / `STAFF` (`expenses` submit allowed for `LEADER`) |
| Leader Portal | `GET /leader-portal/batches/`, `GET /leader-portal/batches/{id}/workspace/`, `POST .../attendance/`, `POST .../report/`, `POST .../photos/` | `LEADER` (assigned batches) / `OWNER` / `STAFF` |
| Public Website | `GET /public/trips/`, `GET /public/trips/<slug>/`, `GET /public/gallery/`, `GET /public/faqs/`, `GET /public/content/`, `POST /public/enquiries/` | `AllowAny` (published only) |
