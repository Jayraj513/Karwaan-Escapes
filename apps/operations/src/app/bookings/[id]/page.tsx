"use client";

import { ArrowLeft, Plus, Printer, Save, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState, LoadingState } from "@/components/ui/DataState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch, formatINR } from "@/lib/api";
import type { BookingItem } from "@/types/operations";

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { notify } = useToast();

  const [booking, setBooking] = useState<BookingItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const [participantForm, setParticipantForm] = useState({
    full_name: "",
    age: "",
    gender: "",
    phone: "",
    emergency_contact: "",
    medical_notes: "",
  });

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<BookingItem>(`/bookings/${id}/`);
      setBooking(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load booking");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadBooking();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadBooking]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setSaving(true);
    try {
      await apiFetch(`/bookings/${booking.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          participants_count: Number(booking.participants_count),
          total_amount: booking.total_amount,
          status: booking.status,
          internal_notes: booking.internal_notes,
        }),
      });
      notify("Booking updated.", "success");
      loadBooking();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddParticipant(e: React.FormEvent) {
    e.preventDefault();
    if (!booking || !participantForm.full_name.trim()) return;
    try {
      await apiFetch(`/bookings/${booking.id}/add_participant/`, {
        method: "POST",
        body: JSON.stringify({
          full_name: participantForm.full_name.trim(),
          age: participantForm.age ? Number(participantForm.age) : null,
          gender: participantForm.gender.trim(),
          phone: participantForm.phone.trim(),
          emergency_contact: participantForm.emergency_contact.trim(),
          medical_notes: participantForm.medical_notes.trim(),
        }),
      });
      notify("Participant added to booking roster.", "success");
      setParticipantForm({
        full_name: "",
        age: "",
        gender: "",
        phone: "",
        emergency_contact: "",
        medical_notes: "",
      });
      loadBooking();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to add participant", "error");
    }
  }

  async function handleCancel() {
    if (!booking) return;
    setSaving(true);
    try {
      await apiFetch(`/bookings/${booking.id}/cancel/`, {
        method: "POST",
        body: JSON.stringify({ reason: "Cancelled from booking details page" }),
      });
      notify("Booking cancelled and seats released.", "success");
      setConfirmCancel(false);
      loadBooking();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cancel failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title={booking ? `Booking ${booking.booking_reference}` : "Booking Details"}
      subtitle={
        booking
          ? `${booking.trip_title} · ${booking.batch_code} (${booking.batch_departure})`
          : "Manage booking status, financial summary, and participants"
      }
      actions={
        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-stone/25 px-3.5 py-1.5 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
          >
            <Printer className="h-3.5 w-3.5" /> Print Summary
          </button>
          <Link
            href="/bookings"
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-stone/25 px-3.5 py-1.5 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Bookings
          </Link>
        </div>
      }
    >
      {loading && <LoadingState label="Loading booking…" />}
      {error && <ErrorState message={error} onRetry={loadBooking} />}

      {!loading && !error && booking && (
        <div className="space-y-6">
          {/* Top summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Customer</span>
              <p className="mt-1 font-medium text-ivory">{booking.customer_name}</p>
              <p className="text-xs text-stone">{booking.customer_phone}</p>
            </div>
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Total Fee</span>
              <p className="mt-1 font-display text-2xl text-ivory">
                {formatINR(booking.total_amount)}
              </p>
              <p className="text-xs text-stone">{booking.participants_count} seat(s)</p>
            </div>
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Verified Paid</span>
              <p className="mt-1 font-display text-2xl text-emerald-300">
                {formatINR(booking.amount_paid)}
              </p>
              <p className="text-xs text-gold">Balance: {formatINR(booking.remaining_balance)}</p>
            </div>
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Statuses</span>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge value={booking.status} />
                <StatusBadge value={booking.payment_status} />
              </div>
            </div>
          </div>

          {/* Edit form */}
          <form onSubmit={handleSave} className="border border-stone/18 bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone/15 pb-3">
              <h2 className="font-display text-xl text-ivory">Booking Controls</h2>
              <div className="no-print flex gap-2">
                {booking.status !== "CANCELLED" && (
                  <button
                    type="button"
                    onClick={() => setConfirmCancel(true)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 border border-red-400/35 px-3.5 py-1.5 text-xs text-red-300 uppercase hover:bg-red-950/50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel Booking
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-gold bg-gold px-4 py-1.5 text-xs font-semibold text-charcoal uppercase"
                >
                  <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Booking Status
                </label>
                <select
                  value={booking.status}
                  onChange={(e) =>
                    setBooking({ ...booking, status: e.target.value as BookingItem["status"] })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                >
                  <option value="ENQUIRY">Enquiry</option>
                  <option value="PENDING_PAYMENT">Pending Payment</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Seats</label>
                <input
                  type="number"
                  min="1"
                  value={booking.participants_count}
                  onChange={(e) =>
                    setBooking({ ...booking, participants_count: Number(e.target.value) || 1 })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Total Booking Amount (INR)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={booking.total_amount}
                  onChange={(e) => setBooking({ ...booking, total_amount: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block font-mono text-[10px] text-stone uppercase">
                Internal Notes
              </label>
              <textarea
                rows={3}
                value={booking.internal_notes}
                onChange={(e) => setBooking({ ...booking, internal_notes: e.target.value })}
                className="mt-1 w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory"
              />
            </div>
          </form>

          {/* Participants */}
          <div className="border border-stone/18 bg-surface p-6">
            <h2 className="font-display text-xl text-ivory">Participant Details</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Age / Gender</th>
                    <th className="py-2 pr-3">Phone</th>
                    <th className="py-2 pr-3">Emergency Contact</th>
                    <th className="py-2">Medical Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/10">
                  {booking.participants.map((p) => (
                    <tr key={p.id}>
                      <td className="py-2.5 pr-3 font-medium text-ivory">{p.full_name}</td>
                      <td className="py-2.5 pr-3 text-stone">
                        {p.age ?? "—"} / {p.gender || "—"}
                      </td>
                      <td className="py-2.5 pr-3 text-ivory">{p.phone || "—"}</td>
                      <td className="py-2.5 pr-3 text-stone">{p.emergency_contact || "—"}</td>
                      <td className="py-2.5 text-stone">{p.medical_notes || "None"}</td>
                    </tr>
                  ))}
                  {booking.participants.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-5 text-center text-stone">
                        No individual participants recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <form
              onSubmit={handleAddParticipant}
              className="no-print mt-5 grid grid-cols-1 gap-3 border-t border-stone/15 pt-4 md:grid-cols-6"
            >
              <input
                required
                value={participantForm.full_name}
                onChange={(e) =>
                  setParticipantForm({ ...participantForm, full_name: e.target.value })
                }
                placeholder="Participant full name *"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory md:col-span-2"
              />
              <input
                type="number"
                value={participantForm.age}
                onChange={(e) => setParticipantForm({ ...participantForm, age: e.target.value })}
                placeholder="Age"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <input
                value={participantForm.phone}
                onChange={(e) => setParticipantForm({ ...participantForm, phone: e.target.value })}
                placeholder="Phone"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <input
                value={participantForm.emergency_contact}
                onChange={(e) =>
                  setParticipantForm({ ...participantForm, emergency_contact: e.target.value })
                }
                placeholder="Emergency contact"
                className="min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
              />
              <button
                type="submit"
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-gold/50 bg-forest/70 px-3 text-xs text-gold uppercase hover:bg-forest"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={handleCancel}
        loading={saving}
        destructive
        title="Cancel Booking"
        message="Cancelling releases seats back to the batch pool. Verified payments must be refunded separately in the Payments ledger."
        confirmLabel="Confirm Cancellation"
      />
    </AppShell>
  );
}
