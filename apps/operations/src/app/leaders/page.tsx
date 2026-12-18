"use client";

import { Compass, Plus, Search, UserCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/DataState";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch } from "@/lib/api";
import type { BatchItem, PaginatedResponse, TrekLeaderItem } from "@/types/operations";

export default function LeadersPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [leaders, setLeaders] = useState<TrekLeaderItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [assignLeader, setAssignLeader] = useState<TrekLeaderItem | null>(null);
  const [assignBatchId, setAssignBatchId] = useState("");
  const [assignNotes, setAssignNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    password: "",
    specialization: "Sahyadri High-Altitude & Forest Trails",
    experience_years: "2",
    emergency_phone: "",
    bio: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      const [lRes, bRes] = await Promise.all([
        apiFetch<PaginatedResponse<TrekLeaderItem>>(`/leaders/?${params.toString()}`),
        apiFetch<PaginatedResponse<BatchItem>>("/batches/"),
      ]);
      setLeaders(lRes.results);
      setBatches(bRes.results.filter((b) => b.status !== "CANCELLED" && b.status !== "COMPLETED"));
      setAssignBatchId(bRes.results[0] ? String(bRes.results[0].id) : "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load trek leaders");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleCreateLeader(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/leaders/create_with_account/", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          experience_years: Number(form.experience_years) || 0,
        }),
      });
      notify("Trek leader profile and login account created.", "success");
      setCreateOpen(false);
      setForm({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        password: "",
        specialization: "Sahyadri High-Altitude & Forest Trails",
        experience_years: "2",
        emergency_phone: "",
        bio: "",
      });
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not create leader", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    if (!assignLeader || !assignBatchId) return;
    setSaving(true);
    try {
      await apiFetch("/leader-assignments/", {
        method: "POST",
        body: JSON.stringify({
          leader: assignLeader.id,
          batch: Number(assignBatchId),
          role_notes: assignNotes.trim(),
        }),
      });
      notify(`Assigned ${assignLeader.full_name} to batch.`, "success");
      setAssignLeader(null);
      setAssignNotes("");
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Assignment failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Trek Leaders"
      subtitle="Manage leader accounts, trail specializations, availability, and upcoming batch assignments."
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase"
        >
          <Plus className="h-4 w-4" /> Create Leader Account
        </button>
      }
    >
      <div className="mb-6 border border-stone/18 bg-surface p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search trek leaders or specialization…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory"
          />
        </div>
      </div>

      {loading && <LoadingState label="Loading trek leaders…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && leaders.length === 0 && (
        <EmptyState
          title="No trek leaders found"
          description="Create a trek leader account so leaders can sign in to the Leader Portal."
        />
      )}

      {!loading && !error && leaders.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {leaders.map((leader) => (
            <div
              key={leader.id}
              className="flex flex-col justify-between border border-stone/18 bg-surface p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl text-ivory">{leader.full_name}</h2>
                    <p className="text-xs text-stone">{leader.email}</p>
                  </div>
                  <StatusBadge
                    value={leader.is_available ? "OPEN" : "CANCELLED"}
                    className="shrink-0"
                  />
                </div>
                <p className="mt-3 text-xs text-ivory/90">{leader.specialization}</p>
                <p className="mt-1 text-xs text-stone">
                  {leader.experience_years} yr(s) experience · Phone: {leader.phone || "—"}
                </p>
                <p className="mt-3 font-mono text-xs text-gold">
                  {leader.assigned_batches_count} assigned batch(es)
                </p>
              </div>

              <div className="mt-4 border-t border-stone/12 pt-3">
                <button
                  type="button"
                  onClick={() => setAssignLeader(leader)}
                  className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 border border-gold/40 bg-forest/50 px-3 text-xs text-gold uppercase hover:bg-forest"
                >
                  <UserCheck className="h-3.5 w-3.5" /> Assign to Batch
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Trek Leader + Account"
        subtitle="Creates a LEADER role account with restricted portal access."
      >
        <form onSubmit={handleCreateLeader} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                First Name *
              </label>
              <input
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Last Name
              </label>
              <input
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Initial Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                value={form.experience_years}
                onChange={(e) => setForm({ ...form, experience_years: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Trail Specialization
            </label>
            <input
              value={form.specialization}
              onChange={(e) => setForm({ ...form, specialization: e.target.value })}
              className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            />
          </div>
          <div className="flex justify-end gap-3 border-t border-stone/15 pt-4">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[40px] border border-stone/25 px-4 text-xs text-stone uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-5 text-xs font-semibold text-charcoal uppercase"
            >
              <Compass className="h-3.5 w-3.5" /> {saving ? "Creating…" : "Create Leader"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(assignLeader)}
        onClose={() => setAssignLeader(null)}
        title={`Assign ${assignLeader?.full_name} to Batch`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAssign} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Departure Batch *
            </label>
            <select
              required
              value={assignBatchId}
              onChange={(e) => setAssignBatchId(e.target.value)}
              className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            >
              {batches.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.batch_code} · {b.trip_title} ({b.departure_date})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Role Notes
            </label>
            <input
              value={assignNotes}
              onChange={(e) => setAssignNotes(e.target.value)}
              placeholder="Lead Trek Coordinator / Sweep Lead"
              className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignLeader(null)}
              className="min-h-[38px] border border-stone/25 px-4 text-xs text-stone uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[38px] border border-gold bg-gold px-4 text-xs font-semibold text-charcoal uppercase"
            >
              Assign Batch
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
