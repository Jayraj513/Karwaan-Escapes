"use client";

import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ErrorState, LoadingState } from "@/components/ui/DataState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch, formatINR } from "@/lib/api";
import type {
  BatchItem,
  BookingItem,
  PaginatedResponse,
  TrekLeaderItem,
} from "@/types/operations";

export default function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { notify } = useToast();

  const [batch, setBatch] = useState<BatchItem | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [leaders, setLeaders] = useState<TrekLeaderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [b, bkRes, lRes] = await Promise.all([
        apiFetch<BatchItem>(`/batches/${id}/`),
        apiFetch<PaginatedResponse<BookingItem>>(`/bookings/?batch=${id}`),
        apiFetch<PaginatedResponse<TrekLeaderItem>>("/leaders/"),
      ]);
      setBatch(b);
      setBookings(bkRes.results);
      setLeaders(lRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load batch details");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!batch) return;
    setSaving(true);
    try {
      await apiFetch(`/batches/${batch.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          departure_date: batch.departure_date,
          return_date: batch.return_date,
          reporting_time: batch.reporting_time,
          meeting_point: batch.meeting_point,
          max_capacity: Number(batch.max_capacity),
          assigned_leader: batch.assigned_leader,
          booking_deadline: batch.booking_deadline || null,
          status: batch.status,
        }),
      });
      notify("Batch schedule updated.", "success");
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title={batch ? `${batch.trip_title} · ${batch.batch_code}` : "Batch Details"}
      subtitle="Update leader assignment, reporting point, capacity, or view registered bookings."
      actions={
        <Link
          href="/batches"
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-stone/25 px-3.5 py-1.5 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Batches
        </Link>
      }
    >
      {loading && <LoadingState label="Loading batch…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && batch && (
        <div className="space-y-6">
          {/* Live capacity bar */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Booked Seats</span>
              <p className="mt-1 font-display text-3xl text-ivory">
                {batch.booked_seats} / {batch.max_capacity}
              </p>
            </div>
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Available Seats</span>
              <p className="mt-1 font-display text-3xl text-gold">{batch.available_seats}</p>
            </div>
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Current Status</span>
              <div className="mt-2">
                <StatusBadge value={batch.status} />
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="border border-stone/18 bg-surface p-6">
            <div className="flex items-center justify-between border-b border-stone/15 pb-3">
              <h2 className="font-display text-xl text-ivory">Batch Settings</h2>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[38px] items-center gap-2 border border-gold bg-gold px-4 py-1.5 text-xs font-semibold text-charcoal uppercase"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save Batch"}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Departure Date
                </label>
                <input
                  type="date"
                  value={batch.departure_date}
                  onChange={(e) => setBatch({ ...batch, departure_date: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Return Date</label>
                <input
                  type="date"
                  value={batch.return_date}
                  onChange={(e) => setBatch({ ...batch, return_date: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Reporting Time
                </label>
                <input
                  value={batch.reporting_time}
                  onChange={(e) => setBatch({ ...batch, reporting_time: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Meeting Point
                </label>
                <input
                  value={batch.meeting_point}
                  onChange={(e) => setBatch({ ...batch, meeting_point: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Max Capacity
                </label>
                <input
                  type="number"
                  min={Math.max(batch.booked_seats, 1)}
                  value={batch.max_capacity}
                  onChange={(e) =>
                    setBatch({ ...batch, max_capacity: Number(e.target.value) || 1 })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Assigned Trek Leader
                </label>
                <select
                  value={batch.assigned_leader ? String(batch.assigned_leader) : ""}
                  onChange={(e) =>
                    setBatch({
                      ...batch,
                      assigned_leader: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                >
                  <option value="">Unassigned</option>
                  {leaders.map((l) => (
                    <option key={l.id} value={String(l.id)}>
                      {l.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Status</label>
                <select
                  value={batch.status}
                  onChange={(e) =>
                    setBatch({ ...batch, status: e.target.value as BatchItem["status"] })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                >
                  <option value="UPCOMING">Upcoming</option>
                  <option value="OPEN">Open for Booking</option>
                  <option value="ALMOST_FULL">Almost Full</option>
                  <option value="FULL">Full</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>
          </form>

          {/* Bookings roster for this batch */}
          <div className="border border-stone/18 bg-surface p-6">
            <h2 className="font-display text-xl text-ivory">Bookings in Batch</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                    <th className="py-2 pr-3">Reference</th>
                    <th className="py-2 pr-3">Customer</th>
                    <th className="py-2 pr-3">Seats</th>
                    <th className="py-2 pr-3">Paid / Total</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/10">
                  {bookings.map((bk) => (
                    <tr key={bk.id}>
                      <td className="py-2.5 pr-3 font-mono text-gold">
                        <Link href={`/bookings/${bk.id}`} className="hover:underline">
                          {bk.booking_reference}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-ivory">{bk.customer_name}</td>
                      <td className="py-2.5 pr-3 font-mono text-ivory">{bk.participants_count}</td>
                      <td className="py-2.5 pr-3 font-mono text-ivory">
                        {formatINR(bk.amount_paid)} / {formatINR(bk.total_amount)}
                      </td>
                      <td className="py-2.5">
                        <StatusBadge value={bk.status} />
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-stone">
                        No bookings assigned to this batch yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
