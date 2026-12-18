export type UserRole = "OWNER" | "STAFF" | "LEADER";

export interface OpsUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  phone: string;
  department: string;
  is_active: boolean;
  date_joined?: string;
  last_login?: string | null;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface TripCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
}

export interface TripItem {
  id: number;
  title: string;
  slug: string;
  category: number;
  category_name: string;
  destination: string;
  region: string;
  difficulty: "EASY" | "MODERATE" | "CHALLENGING";
  duration_days: number;
  duration_label: string;
  start_date: string | null;
  end_date: string | null;
  booking_open_date: string | null;
  booking_close_date: string | null;
  price_per_person: string;
  default_capacity: number;
  short_description: string;
  long_description: string;
  highlights: string[];
  itinerary: { day: string; title: string; summary: string }[];
  inclusions: string[];
  exclusions: string[];
  things_to_carry: string[];
  important_instructions: string[];
  faqs: { question: string; answer: string }[];
  cancellation_policy: string;
  cover_image_url: string;
  is_featured: boolean;
  status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED" | "ARCHIVED";
  batches_count?: number;
}

export interface BatchItem {
  id: number;
  trip: number;
  trip_title: string;
  trip_price: string;
  batch_code: string;
  departure_date: string;
  return_date: string;
  reporting_time: string;
  meeting_point: string;
  max_capacity: number;
  booked_seats: number;
  available_seats: number;
  assigned_leader: number | null;
  leader_name: string | null;
  booking_deadline: string | null;
  status: "UPCOMING" | "OPEN" | "ALMOST_FULL" | "FULL" | "COMPLETED" | "CANCELLED";
}

export interface CustomerItem {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  city: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  notes: string;
  bookings_count: number;
  total_trips_attended: number;
  total_amount_paid: number;
  is_repeat: boolean;
  created_at: string;
}

export interface ParticipantItem {
  id: number;
  booking: number;
  full_name: string;
  age: number | null;
  gender: string;
  phone: string;
  emergency_contact: string;
  medical_notes: string;
}

export interface BookingItem {
  id: number;
  booking_reference: string;
  customer: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  trip: number;
  trip_title: string;
  batch: number;
  batch_departure: string;
  batch_code: string;
  participants_count: number;
  booking_date: string;
  total_amount: string;
  amount_paid: number;
  remaining_balance: number;
  payment_status: "UNPAID" | "PARTIAL" | "PAID" | "REFUNDED";
  status: "ENQUIRY" | "PENDING_PAYMENT" | "CONFIRMED" | "CANCELLED" | "COMPLETED" | "REFUNDED";
  source: string;
  internal_notes: string;
  participants: ParticipantItem[];
}

export interface EnquiryItem {
  id: number;
  reference_code: string;
  customer_name: string;
  email: string;
  phone: string;
  interested_trip: number | null;
  trip_title?: string;
  interested_trip_name: string;
  participant_count: number;
  preferred_date: string;
  message: string;
  source: string;
  assigned_staff: number | null;
  assigned_staff_name: string | null;
  status: "NEW" | "CONTACTED" | "FOLLOW_UP" | "CONVERTED" | "NOT_INTERESTED" | "CLOSED";
  follow_up_date: string | null;
  internal_notes: string;
  converted_booking: number | null;
  converted_booking_ref?: string | null;
  follow_ups: {
    id: number;
    note: string;
    next_follow_up_date: string | null;
    created_by_name: string;
    created_at: string;
  }[];
  created_at: string;
}

export interface PaymentItem {
  id: number;
  payment_reference: string;
  booking: number;
  booking_reference: string;
  customer: number;
  customer_name: string;
  trip_title: string;
  amount: string;
  payment_date: string;
  method: "UPI" | "BANK_TRANSFER" | "CASH" | "OTHER";
  transaction_reference: string;
  status: "PENDING" | "SUBMITTED" | "VERIFIED" | "FAILED" | "REFUNDED";
  verified_by_name: string | null;
  verified_at: string | null;
  notes: string;
}

export interface ExpenseItem {
  id: number;
  expense_reference: string;
  trip: number;
  trip_title: string;
  batch: number | null;
  batch_code: string | null;
  category: string;
  amount: string;
  expense_date: string;
  paid_by: string;
  description: string;
  receipt_url: string;
  approval_status: "PENDING" | "APPROVED" | "REJECTED";
  submitted_by_name: string | null;
  approved_by_name: string | null;
  rejection_reason: string;
}

export interface TrekLeaderItem {
  id: number;
  user: number;
  full_name: string;
  email: string;
  phone: string;
  specialization: string;
  experience_years: number;
  emergency_phone: string;
  is_available: boolean;
  bio: string;
  assigned_batches_count: number;
}

export interface NotificationItem {
  id: number;
  event_type: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface DashboardData {
  kpis: {
    total_trips: number;
    upcoming_trips: number;
    active_batches: number;
    total_bookings: number;
    confirmed_bookings: number;
    pending_enquiries: number;
    total_customers: number;
    total_booking_value: number;
    total_revenue: number;
    outstanding_payments: number;
    total_expenses: number;
    estimated_profit: number;
  };
  sections: {
    recent_bookings: {
      id: number;
      booking_reference: string;
      customer_name: string;
      trip_title: string;
      participants_count: number;
      total_amount: number;
      amount_paid: number;
      status: string;
      booking_date: string;
    }[];
    recent_enquiries: {
      id: number;
      reference_code: string;
      customer_name: string;
      phone: string;
      interested_trip_name: string;
      participant_count: number;
      status: string;
      created_at: string;
    }[];
    upcoming_schedule: {
      id: number;
      batch_code: string;
      trip_title: string;
      departure_date: string;
      max_capacity: number;
      booked_seats: number;
      available_seats: number;
      leader_name: string;
      status: string;
    }[];
    popular_trips: {
      id: number;
      title: string;
      destination: string;
      status: string;
      duration_label?: string;
      start_date?: string | null;
      end_date?: string | null;
      bookings_total: number;
    }[];
    recent_payments: {
      id: number;
      payment_reference: string;
      customer_name: string;
      booking_reference: string;
      amount: number;
      method: string;
      status: string;
      payment_date: string;
    }[];
    pending_approvals: {
      payments_awaiting_verification: number;
      expenses_awaiting_approval: number;
      unassigned_upcoming_batches: number;
    };
  };
  charts: {
    monthly_revenue: { month: string; value: number }[];
    monthly_bookings: { month: string; count: number }[];
    trip_revenue: { trip: string; revenue: number }[];
    batch_occupancy: { batch: string; booked: number; capacity: number; occupancy_pct: number }[];
    expense_breakdown: { category: string; amount: number }[];
    monthly_pnl: { month: string; revenue: number; expenses: number; profit: number }[];
    enquiry_conversion: { status: string; count: number }[];
  };
}
