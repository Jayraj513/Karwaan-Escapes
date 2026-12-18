"use client";

import { Eye, Plus, Search, XCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/DataState";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch, formatINR } from "@/lib/api";
import type {
  BatchItem,
  BookingItem,
  CustomerItem,
  PaginatedResponse,
} from "@/types/operations";

export default function BookingsPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [batchFilter, setBatchFilter] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState<BookingItem | null>(null);

  const [form, setForm] = useState({
    customer_id: "",
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    customer_city: "",
    batch: "",
    participants_count: "1",
    total_amount: "",
    status: "PENDING_PAYMENT",
    source: "MANUAL",
    internal_notes: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (batchFilter) params.set("batch", batchFilter);

      const [bkRes, bRes, cRes] = await Promise.all([
        apiFetch<PaginatedResponse<BookingItem>>(`/bookings/?${params.toString()}`),
        apiFetch<PaginatedResponse<BatchItem>>("/batches/"),
        apiFetch<PaginatedResponse<CustomerItem>>("/customers/"),
      ]);
      setBookings(bkRes.results);
      setBatches(bRes.results);
      setCustomers(cRes.results);
      setForm((prev) => ({
        ...prev,
        batch: prev.batch || (bRes.results[0] ? String(bRes.results[0].id) : ""),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, batchFilter]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!form.batch) {
      notify("Select a departure batch.", "error");
      return;
    }
    if (!form.customer_id && (!form.customer_name.trim() || !form.customer_phone.trim())) {
      notify("Select an existing customer or enter full name and phone.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        batch: Number(form.batch),
        participants_count: Number(form.participants_count),
        status: form.status,
        source: form.source,
        internal_notes: form.internal_notes,
      };
      if (form.total_amount.trim()) {
        payload.total_amount = Number(form.total_amount).toFixed(2);
      }
      if (form.customer_id) {
        payload.customer_id = Number(form.customer_id);
      } else {
        payload.customer_name = form.customer_name.trim();
        payload.customer_phone = form.customer_phone.trim();
        payload.customer_email = form.customer_email.trim();
        payload.customer_city = form.customer_city.trim();
      }
      await apiFetch("/bookings/", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      notify("Booking created cleanly.", "success");
      setCreateOpen(false);
      setForm((prev) => ({
        ...prev,
        customer_id: "",
        customer_name: "",
        customer_phone: "",
        customer_email: "",
        customer_city: "",
        participants_count: "1",
        total_amount: "",
        internal_notes: "",
      }));
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Booking failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelBooking() {
    if (!confirmCancel) return;
    setSaving(true);
    try {
      await apiFetch(`/bookings/${confirmCancel.id}/cancel/`, {
        method: "POST",
        body: JSON.stringify({ reason: "Cancelled from operations console." }),
      });
      notify(`Cancelled booking ${confirmCancel.booking_reference}`, "success");
      setConfirmCancel(null);
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cancel failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Booking Management"
      subtitle="Track participant counts, payment balances, and concurrency-safe batch seats."
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase hover:bg-[#efd662]"
        >
          <Plus className="h-4 w-4" /> Manual Booking
        </button>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-3 border border-stone/18 bg-surface p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer name, phone, or trip…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory placeholder:text-stone/45 focus:border-gold focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by booking status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
        >
          <option value="">All Statuses</option>
          <option value="ENQUIRY">Enquiry</option>
          <option value="PENDING_PAYMENT">Pending Payment</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <select
          aria-label="Filter by batch"
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
        >
          <option value="">All Batches</option>
          {batches.map((b) => (
            <option key={b.id} value={String(b.id)}>
              {b.batch_code} · {b.trip_title}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState label="Loading bookings…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && bookings.length === 0 && (
        <EmptyState
          title="No bookings found"
          description="Create a manual booking or convert an enquiry from the Enquiries workspace."
        />
      )}

      {!loading && !error && bookings.length > 0 && (
        <div className="overflow-x-auto border border-stone/18 bg-surface">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone/15 bg-forest/35 font-mono text-[10px] text-stone uppercase">
                <th className="px-4 py-3">Booking ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Trip / Batch</th>
                <th className="px-4 py-3">Seats</th>
                <th className="px-4 py-3">Paid / Balance</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone/10">
              {bookings.map((bk) => (
                <tr key={bk.id} className="hover:bg-forest/20">
                  <td className="px-4 py-3 font-mono font-semibold text-gold">
                    <Link href={`/bookings/${bk.id}`} className="hover:underline">
                      {bk.booking_reference}
                    </Link>
                    <div className="text-[10px] text-stone">{bk.booking_date}</div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ivory">{bk.customer_name}</p>
                    <p className="text-[11px] text-stone">{bk.customer_phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-ivory">{bk.trip_title}</p>
                    <p className="font-mono text-[11px] text-stone">
                      {bk.batch_code} · {bk.batch_departure}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-mono text-ivory">{bk.participants_count}</td>
                  <td className="px-4 py-3 font-mono">
                    <span className="text-emerald-300">{formatINR(bk.amount_paid)}</span>
                    <div className="text-[11px] text-stone">
                      Bal: {formatINR(bk.remaining_balance)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={bk.payment_status} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={bk.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/bookings/${bk.id}`}
                        className="inline-flex min-h-[32px] items-center gap-1 border border-stone/25 px-2.5 py-1 text-[11px] text-ivory hover:border-gold hover:text-gold"
                      >
                        <Eye className="h-3 w-3" /> Open
                      </Link>
                      {bk.status !== "CANCELLED" && (
                        <button
                          type="button"
                          onClick={() => setConfirmCancel(bk)}
                          aria-label={`Cancel ${bk.booking_reference}`}
                          className="inline-flex min-h-[32px] items-center border border-red-400/30 px-2 py-1 text-red-300 hover:bg-red-950/40"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Manual Booking"
        subtitle="Enforces atomic seat validation to prevent batch overbooking."
      >
        <form onSubmit={handleCreateBooking} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Departure Batch *
            </label>
            <select
              required
              value={form.batch}
              onChange={(e) => setForm({ ...form, batch: e.target.value })}
              className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            >
              {batches.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.trip_title} · {b.batch_code} ({b.available_seats} seats left ·{" "}
                  {formatINR(b.trip_price)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Existing Customer (optional)
            </label>
            <select
              value={form.customer_id}
              onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
              className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            >
              <option value="">+ Create / Match Customer Below</option>
              {customers.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.full_name} ({c.phone})
                </option>
              ))}
            </select>
          </div>

          {!form.customer_id && (
            <div className="grid grid-cols-1 gap-3 border border-stone/15 bg-charcoal/40 p-3 sm:grid-cols-2">
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Customer Full Name *
                </label>
                <input
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Phone Number *
                </label>
                <input
                  required
                  value={form.customer_phone}
                  onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Email</label>
                <input
                  type="email"
                  value={form.customer_email}
                  onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                  className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">City</label>
                <input
                  value={form.customer_city}
                  onChange={(e) => setForm({ ...form, customer_city: e.target.value })}
                  className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Participants *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.participants_count}
                onChange={(e) => setForm({ ...form, participants_count: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Override Amount (optional)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.total_amount}
                onChange={(e) => setForm({ ...form, total_amount: e.target.value })}
                placeholder="Auto from trip price"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Initial Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                <option value="PENDING_PAYMENT">Pending Payment</option>
                <option value="ENQUIRY">Enquiry</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Internal Notes
            </label>
            <textarea
              rows={2}
              value={form.internal_notes}
              onChange={(e) => setForm({ ...form, internal_notes: e.target.value })}
              className="mt-1 w-full border border-stone/25 bg-charcoal p-2.5 text-sm text-ivory"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-stone/15 pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[40px] border border-stone/25 px-4 py-2 text-xs text-stone uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] border border-gold bg-gold px-5 py-2 text-xs font-semibold text-charcoal uppercase"
            >
              {saving ? "Creating…" : "Create Booking"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmCancel)}
        onClose={() => setConfirmCancel(null)}
        onConfirm={handleCancelBooking}
        loading={saving}
        destructive
        title="Cancel Booking"
        message={`Cancel booking ${confirmCancel?.booking_reference}? Its ${confirmCancel?.participants_count} seat(s) will be released back to batch ${confirmCancel?.batch_code}.`}
        confirmLabel="Cancel Booking"
      />
    </AppShell>
  );
}
