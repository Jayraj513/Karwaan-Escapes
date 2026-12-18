"use client";

import { ArrowRightCircle, MessageSquarePlus, Search } from "lucide-react";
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
  EnquiryItem,
  OpsUser,
  PaginatedResponse,
} from "@/types/operations";

export default function EnquiriesPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [staffUsers, setStaffUsers] = useState<OpsUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [activeEnquiry, setActiveEnquiry] = useState<EnquiryItem | null>(null);
  const [followUpNote, setFollowUpNote] = useState("");
  const [nextDate, setNextDate] = useState("");

  const [convertTarget, setConvertTarget] = useState<EnquiryItem | null>(null);
  const [convertBatch, setConvertBatch] = useState("");
  const [convertSeats, setConvertSeats] = useState("1");
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);

      const [enqRes, batchRes] = await Promise.all([
        apiFetch<PaginatedResponse<EnquiryItem>>(`/enquiries/?${params.toString()}`),
        apiFetch<PaginatedResponse<BatchItem>>("/batches/"),
      ]);
      setEnquiries(enqRes.results);
      setBatches(batchRes.results);
      if (user?.role === "OWNER") {
        const usersRes = await apiFetch<PaginatedResponse<OpsUser>>("/users/");
        setStaffUsers(usersRes.results.filter((u) => u.role === "OWNER" || u.role === "STAFF"));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load enquiries");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, user]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleQuickUpdate(enq: EnquiryItem, patch: Record<string, unknown>) {
    try {
      await apiFetch(`/enquiries/${enq.id}/`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      notify(`Updated ${enq.reference_code}`, "success");
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    }
  }

  async function handleAddFollowUp(e: React.FormEvent) {
    e.preventDefault();
    if (!activeEnquiry || !followUpNote.trim()) return;
    setSaving(true);
    try {
      await apiFetch(`/enquiries/${activeEnquiry.id}/add_follow_up/`, {
        method: "POST",
        body: JSON.stringify({
          note: followUpNote.trim(),
          next_follow_up_date: nextDate || null,
        }),
      });
      notify("Follow-up logged.", "success");
      setFollowUpNote("");
      setNextDate("");
      setActiveEnquiry(null);
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not log follow-up", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleConvert(e: React.FormEvent) {
    e.preventDefault();
    if (!convertTarget || !convertBatch) return;
    setSaving(true);
    try {
      const booking = await apiFetch<{ id: number; booking_reference: string }>(
        `/enquiries/${convertTarget.id}/convert/`,
        {
          method: "POST",
          body: JSON.stringify({
            batch: Number(convertBatch),
            participants_count: Number(convertSeats),
          }),
        }
      );
      notify(
        `Converted into pending booking ${booking.booking_reference}. Verify payment to confirm seats.`,
        "success"
      );
      setConvertTarget(null);
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Conversion failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Enquiry Management"
      subtitle="Website and manual leads. Converting an enquiry creates a Pending Payment booking requiring payment verification."
    >
      <div className="mb-6 grid grid-cols-1 gap-3 border border-stone/18 bg-surface p-4 md:grid-cols-3">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer name, phone, or trip…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory"
          />
        </div>
        <select
          aria-label="Filter by enquiry status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
        >
          <option value="">All Statuses</option>
          <option value="NEW">New</option>
          <option value="CONTACTED">Contacted</option>
          <option value="FOLLOW_UP">Follow-up</option>
          <option value="CONVERTED">Converted</option>
          <option value="NOT_INTERESTED">Not Interested</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {loading && <LoadingState label="Loading enquiries…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && enquiries.length === 0 && (
        <EmptyState
          title="No enquiries found"
          description="Public website enquiries and manual leads will appear here once submitted."
        />
      )}

      {!loading && !error && enquiries.length > 0 && (
        <div className="space-y-4">
          {enquiries.map((enq) => (
            <div key={enq.id} className="border border-stone/18 bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-gold">
                      {enq.reference_code}
                    </span>
                    <StatusBadge value={enq.status} />
                    <span className="font-mono text-[10px] text-stone uppercase">
                      {enq.source}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-2xl text-ivory">
                    {enq.customer_name} · <span className="text-base text-stone">{enq.phone}</span>
                  </h2>
                  <p className="text-xs text-stone">
                    Trip: {enq.trip_title || enq.interested_trip_name || "General"} ·{" "}
                    {enq.participant_count} traveller(s) · Preferred: {enq.preferred_date || "Flexible"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Status for ${enq.reference_code}`}
                    value={enq.status}
                    disabled={enq.status === "CONVERTED"}
                    onChange={(e) => handleQuickUpdate(enq, { status: e.target.value })}
                    className="min-h-[36px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory disabled:opacity-60"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="FOLLOW_UP">Follow-up</option>
                    <option value="CONVERTED">Converted</option>
                    <option value="NOT_INTERESTED">Not Interested</option>
                    <option value="CLOSED">Closed</option>
                  </select>

                  {user?.role === "OWNER" && staffUsers.length > 0 && (
                    <select
                      aria-label={`Assign staff for ${enq.reference_code}`}
                      value={enq.assigned_staff ? String(enq.assigned_staff) : ""}
                      onChange={(e) =>
                        handleQuickUpdate(enq, {
                          assigned_staff: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="min-h-[36px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
                    >
                      <option value="">Unassigned</option>
                      {staffUsers.map((s) => (
                        <option key={s.id} value={String(s.id)}>
                          {s.full_name}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveEnquiry(enq)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 border border-stone/25 px-3 py-1.5 text-xs text-ivory hover:border-gold hover:text-gold"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" /> Follow-ups ({enq.follow_ups.length})
                  </button>

                  {enq.converted_booking ? (
                    <Link
                      href={`/bookings/${enq.converted_booking}`}
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-emerald-400/40 bg-emerald-950/50 px-3 py-1.5 font-mono text-xs text-emerald-200"
                    >
                      Booking {enq.converted_booking_ref || `#${enq.converted_booking}`} →
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setConvertTarget(enq);
                        setConvertSeats(String(enq.participant_count || 1));
                        const matching = batches.find((b) => b.trip === enq.interested_trip);
                        setConvertBatch(
                          matching ? String(matching.id) : batches[0] ? String(batches[0].id) : ""
                        );
                      }}
                      className="inline-flex min-h-[36px] items-center gap-1.5 border border-gold bg-gold px-3 py-1.5 text-xs font-semibold text-charcoal uppercase"
                    >
                      <ArrowRightCircle className="h-3.5 w-3.5" /> Convert to Booking
                    </button>
                  )}
                </div>
              </div>

              {enq.message && (
                <p className="mt-3 border-l-2 border-gold/40 bg-charcoal/50 px-3 py-2 text-xs text-ivory/90">
                  {enq.message}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Follow-ups modal */}
      <Modal
        open={Boolean(activeEnquiry)}
        onClose={() => setActiveEnquiry(null)}
        title={activeEnquiry ? `Follow-ups · ${activeEnquiry.reference_code}` : "Follow-ups"}
        subtitle={activeEnquiry ? `${activeEnquiry.customer_name} (${activeEnquiry.phone})` : ""}
      >
        {activeEnquiry && (
          <div className="space-y-4">
            <div className="max-h-60 space-y-2.5 overflow-y-auto">
              {activeEnquiry.follow_ups.map((f) => (
                <div key={f.id} className="border border-stone/15 bg-charcoal/60 p-3 text-xs">
                  <div className="flex justify-between font-mono text-[10px] text-stone">
                    <span>{f.created_by_name}</span>
                    <span>{f.created_at.slice(0, 10)}</span>
                  </div>
                  <p className="mt-1 text-ivory">{f.note}</p>
                  {f.next_follow_up_date && (
                    <p className="mt-1 font-mono text-[10px] text-gold">
                      Reminder: {f.next_follow_up_date}
                    </p>
                  )}
                </div>
              ))}
              {activeEnquiry.follow_ups.length === 0 && (
                <p className="text-xs text-stone">No follow-up notes logged yet.</p>
              )}
            </div>

            <form onSubmit={handleAddFollowUp} className="space-y-3 border-t border-stone/15 pt-4">
              <textarea
                required
                rows={3}
                value={followUpNote}
                onChange={(e) => setFollowUpNote(e.target.value)}
                placeholder="Call outcome, trekker questions, or next action…"
                className="w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory"
              />
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Next Follow-up Reminder (optional)
                </label>
                <input
                  type="date"
                  value={nextDate}
                  onChange={(e) => setNextDate(e.target.value)}
                  className="mt-1 min-h-[38px] border border-stone/25 bg-charcoal px-3 text-xs text-ivory"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[38px] border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
                >
                  {saving ? "Saving…" : "Log Follow-up"}
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      {/* Convert Enquiry Modal */}
      <Modal
        open={Boolean(convertTarget)}
        onClose={() => setConvertTarget(null)}
        title="Convert Enquiry to Booking"
        subtitle="Creates a Pending Payment booking. Booking is confirmed only after verified payment."
      >
        {convertTarget && (
          <form onSubmit={handleConvert} className="space-y-4">
            <p className="text-sm text-ivory">
              Lead: <strong>{convertTarget.customer_name}</strong> ({convertTarget.phone})
            </p>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Select Batch *
              </label>
              <select
                required
                value={convertBatch}
                onChange={(e) => setConvertBatch(e.target.value)}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                {batches.map((b) => (
                  <option key={b.id} value={String(b.id)}>
                    {b.trip_title} · {b.batch_code} ({b.available_seats} left ·{" "}
                    {formatINR(b.trip_price)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Seats / Participants *
              </label>
              <input
                type="number"
                min="1"
                required
                value={convertSeats}
                onChange={(e) => setConvertSeats(e.target.value)}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div className="flex justify-end gap-3 border-t border-stone/15 pt-4">
              <button
                type="button"
                onClick={() => setConvertTarget(null)}
                className="min-h-[40px] border border-stone/25 px-4 text-xs text-stone uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[40px] border border-gold bg-gold px-5 text-xs font-semibold text-charcoal uppercase"
              >
                {saving ? "Converting…" : "Convert to Booking"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </AppShell>
  );
}
