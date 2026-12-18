"use client";

import {
  Archive,
  Eye,
  Globe,
  GlobeLock,
  Mountain,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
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
import { computeTripDuration, formatDateISO, formatTripDateRange, tripDateSchema } from "@/lib/dates";
import type { PaginatedResponse, TripCategory, TripItem } from "@/types/operations";

export default function TripsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [categories, setCategories] = useState<TripCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<TripItem | null>(null);

  const [form, setForm] = useState({
    title: "",
    slug: "",
    category: "",
    destination: "",
    region: "Sahyadri Range",
    difficulty: "MODERATE",
    duration_days: "2",
    duration_label: "2 Days / 1 Night",
    start_date: "",
    end_date: "",
    booking_open_date: "",
    booking_close_date: "",
    price_per_person: "2499",
    default_capacity: "20",
    short_description: "",
    long_description: "",
    cover_image_url: "",
    is_featured: false,
    status: "DRAFT",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (categoryFilter) params.set("category", categoryFilter);
      const [tripsRes, catRes] = await Promise.all([
        apiFetch<PaginatedResponse<TripItem>>(`/trips/?${params.toString()}`),
        apiFetch<PaginatedResponse<TripCategory>>("/trip-categories/"),
      ]);
      setTrips(tripsRes.results);
      setCategories(catRes.results);
      setForm((prev) => ({
        ...prev,
        category: prev.category || (catRes.results[0] ? String(catRes.results[0].id) : ""),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load trips");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const id = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(id);
  }, [user, loadData]);

  async function handleCreateTrip(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!form.title.trim() || !form.destination.trim() || !form.category) {
      const msg = "Title, category, and destination are required.";
      setFormError(msg);
      notify(msg, "error");
      return;
    }
    const dateCheck = tripDateSchema.safeParse({
      start_date: form.start_date,
      end_date: form.end_date,
      booking_open_date: form.booking_open_date,
      booking_close_date: form.booking_close_date,
    });
    if (!dateCheck.success) {
      const msg = dateCheck.error.issues[0]?.message || "Invalid trip dates.";
      setFormError(msg);
      notify(msg, "error");
      return;
    }
    setSaving(true);
    try {
      const slugVal =
        form.slug.trim() ||
        form.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      const autoDur = computeTripDuration(form.start_date, form.end_date);
      await apiFetch<TripItem>("/trips/", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          slug: slugVal,
          category: Number(form.category),
          duration_days: autoDur ? autoDur.days : Number(form.duration_days),
          duration_label: autoDur ? autoDur.label : form.duration_label,
          start_date: form.start_date || null,
          end_date: form.end_date || null,
          booking_open_date: form.booking_open_date || null,
          booking_close_date: form.booking_close_date || null,
          default_capacity: Number(form.default_capacity),
          price_per_person: Number(form.price_per_person).toFixed(2),
          highlights: ["Curated small-group departure"],
          itinerary: [{ day: "Day 1", title: "Arrival & Trailhead", summary: "Briefing and ascent." }],
          inclusions: ["Trek leadership", "First aid support"],
          exclusions: ["Personal gear"],
          things_to_carry: ["Trekking shoes", "2L water"],
          important_instructions: ["Follow trek leader briefings."],
          faqs: [],
        }),
      });
      notify("Trip created successfully.", "success");
      setCreateOpen(false);
      setForm((prev) => ({
        ...prev,
        title: "",
        slug: "",
        destination: "",
        start_date: "",
        end_date: "",
        booking_open_date: "",
        booking_close_date: "",
        duration_days: "2",
        duration_label: "2 Days / 1 Night",
        short_description: "",
        long_description: "",
      }));
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to create trip", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(trip: TripItem, nextStatus: string) {
    try {
      await apiFetch(`/trips/${trip.id}/set_status/`, {
        method: "POST",
        body: JSON.stringify({ status: nextStatus }),
      });
      notify(`${trip.title} updated to ${nextStatus}`, "success");
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Status update failed", "error");
    }
  }

  async function handleDeleteTrip() {
    if (!confirmDelete) return;
    setSaving(true);
    try {
      await apiFetch(`/trips/${confirmDelete.id}/`, { method: "DELETE" });
      notify(`Deleted trip "${confirmDelete.title}"`, "success");
      setConfirmDelete(null);
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Cannot delete trip", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Trip Catalogue"
      subtitle="Create, edit, publish, and archive trekking expeditions. Only Published trips appear on the public website."
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase hover:bg-[#efd662]"
        >
          <Plus className="h-4 w-4" /> Create Trip
        </button>
      }
    >
      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-3 border border-stone/18 bg-surface p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by trip title, destination, or region…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory placeholder:text-stone/45 focus:border-gold focus:outline-none"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="UNPUBLISHED">Unpublished</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState label="Loading trips…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && trips.length === 0 && (
        <EmptyState
          title="No trips found"
          description="Adjust your search filters or create a new Karwaan expedition."
          action={
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase"
            >
              Create First Trip
            </button>
          }
        />
      )}

      {!loading && !error && trips.length > 0 && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="flex flex-col justify-between border border-stone/18 bg-surface p-5 transition-colors hover:border-stone/35"
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] tracking-wider text-gold uppercase">
                        {trip.category_name}
                      </span>
                      {trip.is_featured && (
                        <span className="inline-flex items-center gap-1 border border-gold/40 bg-gold/10 px-1.5 py-0.5 font-mono text-[10px] text-gold uppercase">
                          <Sparkles className="h-3 w-3" /> Featured
                        </span>
                      )}
                    </div>
                    <h2 className="mt-1 font-display text-2xl font-medium text-ivory">
                      {trip.title}
                    </h2>
                    <p className="text-xs text-stone">
                      {trip.destination} · {trip.duration_label} · {trip.difficulty}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-gold">
                      Schedule: {formatTripDateRange(trip.start_date, trip.end_date)}
                      {(trip.booking_open_date || trip.booking_close_date) && (
                        <span className="ml-2 text-stone">
                          · Booking:{" "}
                          {trip.booking_open_date ? formatDateISO(trip.booking_open_date) : "Open"} →{" "}
                          {trip.booking_close_date ? formatDateISO(trip.booking_close_date) : "Until start"}
                        </span>
                      )}
                    </p>
                  </div>
                  <StatusBadge value={trip.status} />
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-stone">
                  {trip.short_description || "No short summary added yet."}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-t border-b border-stone/12 py-3 text-xs">
                  <div>
                    <span className="block font-mono text-[10px] text-stone uppercase">
                      Base Fee
                    </span>
                    <span className="font-mono font-semibold text-gold">
                      {formatINR(trip.price_per_person)}
                    </span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] text-stone uppercase">
                      Capacity
                    </span>
                    <span className="font-mono text-ivory">{trip.default_capacity} pax</span>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] text-stone uppercase">
                      Batches
                    </span>
                    <span className="font-mono text-ivory">{trip.batches_count ?? 0}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/trips/${trip.id}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 border border-stone/25 px-3 py-1.5 text-xs font-medium text-ivory hover:border-gold hover:text-gold"
                  >
                    <Eye className="h-3.5 w-3.5" /> Edit Details
                  </Link>
                  {trip.status !== "PUBLISHED" ? (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(trip, "PUBLISHED")}
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-emerald-400/35 bg-emerald-950/50 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-900/70"
                    >
                      <Globe className="h-3.5 w-3.5" /> Publish
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(trip, "UNPUBLISHED")}
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-amber-400/35 bg-amber-950/50 px-3 py-1.5 text-xs text-amber-200 hover:bg-amber-900/60"
                    >
                      <GlobeLock className="h-3.5 w-3.5" /> Unpublish
                    </button>
                  )}
                  {trip.status !== "ARCHIVED" && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(trip, "ARCHIVED")}
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-stone/20 px-3 py-1.5 text-xs text-stone hover:border-stone/40 hover:text-ivory"
                    >
                      <Archive className="h-3.5 w-3.5" /> Archive
                    </button>
                  )}
                </div>

                {user?.role === "OWNER" && (
                  <button
                    type="button"
                    aria-label={`Delete ${trip.title}`}
                    onClick={() => setConfirmDelete(trip)}
                    className="inline-flex min-h-[36px] items-center gap-1 border border-red-400/30 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Trip Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Expedition"
        subtitle="Add full itinerary, FAQs, and media from the trip detail editor after creation."
      >
        <form onSubmit={handleCreateTrip} noValidate className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="border border-red-400/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200"
            >
              {formError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Trip Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Harishchandragad Kokankada Trek"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                URL Slug
              </label>
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated-if-blank"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Category *
              </label>
              <select
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Destination *
              </label>
              <input
                required
                value={form.destination}
                onChange={(e) => setForm({ ...form, destination: e.target.value })}
                placeholder="Ahmednagar, Maharashtra"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Difficulty
              </label>
              <select
                value={form.difficulty}
                onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              >
                <option value="EASY">Easy</option>
                <option value="MODERATE">Moderate</option>
                <option value="CHALLENGING">Challenging</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Trip Start Date
              </label>
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => {
                  const start_date = e.target.value;
                  const dur = computeTripDuration(start_date, form.end_date);
                  setForm({
                    ...form,
                    start_date,
                    duration_days: dur ? String(dur.days) : form.duration_days,
                    duration_label: dur ? dur.label : form.duration_label,
                  });
                }}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Trip End Date
              </label>
              <input
                type="date"
                min={form.start_date || undefined}
                value={form.end_date}
                onChange={(e) => {
                  const end_date = e.target.value;
                  const dur = computeTripDuration(form.start_date, end_date);
                  setForm({
                    ...form,
                    end_date,
                    duration_days: dur ? String(dur.days) : form.duration_days,
                    duration_label: dur ? dur.label : form.duration_label,
                  });
                }}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Booking Opening Date (optional)
              </label>
              <input
                type="date"
                max={form.end_date || undefined}
                value={form.booking_open_date}
                onChange={(e) => setForm({ ...form, booking_open_date: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Booking Closing Date (optional)
              </label>
              <input
                type="date"
                min={form.booking_open_date || undefined}
                max={form.end_date || undefined}
                value={form.booking_close_date}
                onChange={(e) => setForm({ ...form, booking_close_date: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Duration Label {computeTripDuration(form.start_date, form.end_date) ? "(Auto)" : ""}
              </label>
              <input
                value={form.duration_label}
                onChange={(e) => setForm({ ...form, duration_label: e.target.value })}
                placeholder="2 Days / 1 Night"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Price Per Person (INR)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price_per_person}
                onChange={(e) => setForm({ ...form, price_per_person: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Default Batch Capacity
              </label>
              <input
                type="number"
                min="1"
                value={form.default_capacity}
                onChange={(e) => setForm({ ...form, default_capacity: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Short Description *
            </label>
            <textarea
              required
              rows={2}
              value={form.short_description}
              onChange={(e) => setForm({ ...form, short_description: e.target.value })}
              placeholder="Concise expedition overview shown on trip cards."
              className="mt-1 w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory focus:border-gold focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              id="create-featured"
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              className="h-4 w-4 accent-[#E7C943]"
            />
            <label htmlFor="create-featured" className="text-xs text-ivory">
              Feature on public website homepage
            </label>
          </div>

          <div className="flex justify-end gap-3 border-t border-stone/15 pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[40px] border border-stone/25 px-4 py-2 text-xs text-stone uppercase hover:text-ivory"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-5 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase hover:bg-[#efd662] disabled:opacity-60"
            >
              <Mountain className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Create Trip"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDeleteTrip}
        loading={saving}
        destructive
        title="Delete Trip"
        message={`Are you sure you want to delete "${confirmDelete?.title}"? Trips with existing bookings cannot be deleted and should be archived instead.`}
        confirmLabel="Delete Trip"
      />
    </AppShell>
  );
}
