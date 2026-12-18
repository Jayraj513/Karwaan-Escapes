"use client";

import { CalendarClock, Eye, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/DataState";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch, formatINR } from "@/lib/api";
import type {
  BatchItem,
  PaginatedResponse,
  TrekLeaderItem,
  TripItem,
} from "@/types/operations";

export default function BatchesPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [leaders, setLeaders] = useState<TrekLeaderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tripFilter, setTripFilter] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    trip: "",
    batch_code: "",
    departure_date: "",
    return_date: "",
    reporting_time: "06:00 AM",
    meeting_point: "",
    max_capacity: "20",
    assigned_leader: "",
    booking_deadline: "",
    status: "OPEN",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (tripFilter) params.set("trip", tripFilter);

      const [bRes, tRes, lRes] = await Promise.all([
        apiFetch<PaginatedResponse<BatchItem>>(`/batches/?${params.toString()}`),
        apiFetch<PaginatedResponse<TripItem>>("/trips/"),
        apiFetch<PaginatedResponse<TrekLeaderItem>>("/leaders/"),
      ]);
      setBatches(bRes.results);
      setTrips(tRes.results);
      setLeaders(lRes.results);
      setForm((prev) => ({
        ...prev,
        trip: prev.trip || (tRes.results[0] ? String(tRes.results[0].id) : ""),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load batches");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, tripFilter]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleCreateBatch(e: React.FormEvent) {
    e.preventDefault();
    if (!form.trip || !form.batch_code.trim() || !form.departure_date || !form.return_date) {
      notify("Trip, batch code, departure date, and return date are required.", "error");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/batches/", {
        method: "POST",
        body: JSON.stringify({
          trip: Number(form.trip),
          batch_code: form.batch_code.trim().toUpperCase(),
          departure_date: form.departure_date,
          return_date: form.return_date,
          reporting_time: form.reporting_time,
          meeting_point: form.meeting_point,
          max_capacity: Number(form.max_capacity),
          assigned_leader: form.assigned_leader ? Number(form.assigned_leader) : null,
          booking_deadline: form.booking_deadline || null,
          status: form.status,
        }),
      });
      notify("Departure batch scheduled.", "success");
      setCreateOpen(false);
      setForm((prev) => ({ ...prev, batch_code: "", meeting_point: "" }));
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not schedule batch", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Departure Batches"
      subtitle="Manage batch capacity, departure dates, assigned trek leaders, and live seat availability."
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase hover:bg-[#efd662]"
        >
          <Plus className="h-4 w-4" /> Schedule Batch
        </button>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-3 border border-stone/18 bg-surface p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search batch code, meeting point, or trip…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory placeholder:text-stone/45 focus:border-gold focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by trip"
          value={tripFilter}
          onChange={(e) => setTripFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
        >
          <option value="">All Trips</option>
          {trips.map((t) => (
            <option key={t.id} value={String(t.id)}>
              {t.title}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="OPEN">Open for Booking</option>
          <option value="ALMOST_FULL">Almost Full</option>
          <option value="FULL">Full</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {loading && <LoadingState label="Loading departure batches…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && batches.length === 0 && (
        <EmptyState
          title="No batches scheduled"
          description="Schedule a departure batch for any trip to start accepting seat bookings."
        />
      )}

      {!loading && !error && batches.length > 0 && (
        <div className="overflow-x-auto border border-stone/18 bg-surface">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone/15 bg-forest/35 font-mono text-[10px] text-stone uppercase">
                <th className="px-4 py-3">Batch Code</th>
                <th className="px-4 py-3">Trip</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Meeting Point</th>
                <th className="px-4 py-3">Leader</th>
                <th className="px-4 py-3">Occupancy</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone/10">
              {batches.map((b) => {
                const pct = Math.min(Math.round((b.booked_seats / Math.max(b.max_capacity, 1)) * 100), 100);
                return (
                  <tr key={b.id} className="hover:bg-forest/20">
                    <td className="px-4 py-3 font-mono font-semibold text-gold">{b.batch_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-ivory">{b.trip_title}</p>
                      <p className="font-mono text-[11px] text-stone">{formatINR(b.trip_price)}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-ivory">
                      {b.departure_date} → {b.return_date}
                    </td>
                    <td className="px-4 py-3 text-stone">
                      {b.meeting_point || "TBD"} ({b.reporting_time})
                    </td>
                    <td className="px-4 py-3 text-ivory">{b.leader_name || "Unassigned"}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-ivory">
                          {b.booked_seats}/{b.max_capacity}
                        </span>
                        <span className="text-[11px] text-stone">({b.available_seats} left)</span>
                      </div>
                      <div className="mt-1 h-1.5 w-24 bg-charcoal">
                        <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={b.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/batches/${b.id}`}
                        className="inline-flex min-h-[32px] items-center gap-1 border border-stone/25 px-2.5 py-1 text-[11px] text-ivory hover:border-gold hover:text-gold"
                      >
                        <Eye className="h-3 w-3" /> Manage
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Schedule Departure Batch"
        subtitle="Available seats update automatically when bookings are confirmed or cancelled."
      >
        <form onSubmit={handleCreateBatch} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] text-stone uppercase">Trip *</label>
              <select
                required
                value={form.trip}
                onChange={(e) => setForm({ ...form, trip: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                {trips.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.title} ({formatINR(t.price_per_person)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Batch Code *
              </label>
              <input
                required
                value={form.batch_code}
                onChange={(e) => setForm({ ...form, batch_code: e.target.value })}
                placeholder="HAR-2026-NOV01"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Assigned Trek Leader
              </label>
              <select
                value={form.assigned_leader}
                onChange={(e) => setForm({ ...form, assigned_leader: e.target.value })}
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
              <label className="block font-mono text-[10px] text-stone uppercase">
                Departure Date *
              </label>
              <input
                type="date"
                required
                value={form.departure_date}
                onChange={(e) => setForm({ ...form, departure_date: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Return Date *
              </label>
              <input
                type="date"
                required
                value={form.return_date}
                onChange={(e) => setForm({ ...form, return_date: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Reporting Time
              </label>
              <input
                value={form.reporting_time}
                onChange={(e) => setForm({ ...form, reporting_time: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Max Capacity *
              </label>
              <input
                type="number"
                min="1"
                required
                value={form.max_capacity}
                onChange={(e) => setForm({ ...form, max_capacity: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Meeting Point
              </label>
              <input
                value={form.meeting_point}
                onChange={(e) => setForm({ ...form, meeting_point: e.target.value })}
                placeholder="Pune FC Road / Mumbai Dadar"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                <option value="UPCOMING">Upcoming</option>
                <option value="OPEN">Open for Booking</option>
                <option value="ALMOST_FULL">Almost Full</option>
                <option value="FULL">Full</option>
              </select>
            </div>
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
              className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-5 py-2 text-xs font-semibold text-charcoal uppercase"
            >
              <CalendarClock className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Create Batch"}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
