"use client";

import { CheckCircle2, Plus, Receipt, Search, XCircle } from "lucide-react";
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
  ExpenseItem,
  PaginatedResponse,
  TripItem,
} from "@/types/operations";

const CATEGORIES = [
  { value: "TRANSPORT", label: "Transportation" },
  { value: "ACCOMMODATION", label: "Accommodation" },
  { value: "FOOD", label: "Food" },
  { value: "LEADER_FEE", label: "Trek Leader Payment" },
  { value: "EQUIPMENT", label: "Equipment" },
  { value: "PERMISSIONS", label: "Permissions / Permits" },
  { value: "MISC", label: "Miscellaneous" },
];

export default function ExpensesPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [catFilter, setCatFilter] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [confirmApprove, setConfirmApprove] = useState<ExpenseItem | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ExpenseItem | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const [form, setForm] = useState({
    trip: "",
    batch: "",
    category: "TRANSPORT",
    amount: "",
    expense_date: new Date().toISOString().slice(0, 10),
    paid_by: "",
    description: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("approval_status", statusFilter);
      if (catFilter) params.set("category", catFilter);

      const [eRes, tRes, bRes] = await Promise.all([
        apiFetch<PaginatedResponse<ExpenseItem>>(`/expenses/?${params.toString()}`),
        apiFetch<PaginatedResponse<TripItem>>("/trips/"),
        apiFetch<PaginatedResponse<BatchItem>>("/batches/"),
      ]);
      setExpenses(eRes.results);
      setTrips(tRes.results);
      setBatches(bRes.results);
      setForm((prev) => ({
        ...prev,
        trip: prev.trip || (tRes.results[0] ? String(tRes.results[0].id) : ""),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load expenses");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, catFilter]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleCreateExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!form.trip || !form.amount) {
      notify("Select a trip and enter amount.", "error");
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("trip", form.trip);
      if (form.batch) fd.append("batch", form.batch);
      fd.append("category", form.category);
      fd.append("amount", Number(form.amount).toFixed(2));
      fd.append("expense_date", form.expense_date);
      fd.append("paid_by", form.paid_by.trim() || user?.full_name || "Operations");
      fd.append("description", form.description.trim());
      if (receiptFile) fd.append("receipt", receiptFile);

      await apiFetch("/expenses/", {
        method: "POST",
        body: fd,
        isFormData: true,
      });
      notify("Expense submitted for approval.", "success");
      setCreateOpen(false);
      setReceiptFile(null);
      setForm((prev) => ({ ...prev, amount: "", description: "", batch: "" }));
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to submit expense", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleApprove() {
    if (!confirmApprove) return;
    setSaving(true);
    try {
      await apiFetch(`/expenses/${confirmApprove.id}/approve/`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      notify(`Approved ${confirmApprove.expense_reference}`, "success");
      setConfirmApprove(null);
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Approval failed", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    setSaving(true);
    try {
      await apiFetch(`/expenses/${rejectTarget.id}/reject/`, {
        method: "POST",
        body: JSON.stringify({ reason: rejectReason.trim() || "Rejected during audit" }),
      });
      notify(`Rejected ${rejectTarget.expense_reference}`, "info");
      setRejectTarget(null);
      setRejectReason("");
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Rejection failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Expense Management"
      subtitle="Only Approved expenses are subtracted from Verified revenue in Profit & Loss reporting."
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase"
        >
          <Plus className="h-4 w-4" /> Submit Expense
        </button>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-3 border border-stone/18 bg-surface p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, description, paid by, or trip…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory"
          />
        </div>
        <select
          aria-label="Filter by approval status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
        >
          <option value="">All Approval Statuses</option>
          <option value="PENDING">Pending Approval</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select
          aria-label="Filter by category"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {loading && <LoadingState label="Loading expense ledger…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && expenses.length === 0 && (
        <EmptyState
          title="No expenses logged"
          description="Submit trek transport, food, stay, or permit costs here."
        />
      )}

      {!loading && !error && expenses.length > 0 && (
        <div className="overflow-x-auto border border-stone/18 bg-surface">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone/15 bg-forest/35 font-mono text-[10px] text-stone uppercase">
                <th className="px-4 py-3">Expense Ref</th>
                <th className="px-4 py-3">Trip / Batch</th>
                <th className="px-4 py-3">Category &amp; Details</th>
                <th className="px-4 py-3">Date / Paid By</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Approval</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone/10">
              {expenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-forest/20">
                  <td className="px-4 py-3 font-mono font-semibold text-gold">
                    {exp.expense_reference}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ivory">{exp.trip_title}</p>
                    <p className="font-mono text-[11px] text-stone">
                      {exp.batch_code || "General"}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-[11px] text-ivory">{exp.category}</p>
                    <p className="text-stone">{exp.description || "—"}</p>
                    {exp.receipt_url && (
                      <a
                        href={exp.receipt_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[10px] text-gold underline"
                      >
                        View Receipt
                      </a>
                    )}
                  </td>
                  <td className="px-4 py-3 text-stone">
                    <span className="font-mono text-ivory">{exp.expense_date}</span>
                    <div className="text-[11px]">{exp.paid_by}</div>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-red-300">
                    {formatINR(exp.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={exp.approval_status} />
                    {exp.rejection_reason && (
                      <p className="mt-1 text-[10px] text-red-300">{exp.rejection_reason}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {exp.approval_status === "PENDING" && (
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmApprove(exp)}
                          className="inline-flex min-h-[32px] items-center gap-1 border border-emerald-400/40 bg-emerald-950/50 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-900"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectTarget(exp)}
                          className="inline-flex min-h-[32px] items-center gap-1 border border-red-400/35 px-2.5 py-1 text-[11px] text-red-300 hover:bg-red-950/50"
                        >
                          <XCircle className="h-3 w-3" /> Reject
                        </button>
                      </div>
                    )}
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
        title="Submit Operational Expense"
        subtitle="Attach receipt photos or PDF bills where applicable."
      >
        <form onSubmit={handleCreateExpense} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Trip *</label>
              <select
                required
                value={form.trip}
                onChange={(e) => setForm({ ...form, trip: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                {trips.map((t) => (
                  <option key={t.id} value={String(t.id)}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Batch (optional)
              </label>
              <select
                value={form.batch}
                onChange={(e) => setForm({ ...form, batch: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                <option value="">General trip expense</option>
                {batches
                  .filter((b) => !form.trip || String(b.trip) === form.trip)
                  .map((b) => (
                    <option key={b.id} value={String(b.id)}>
                      {b.batch_code} ({b.departure_date})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Amount (INR) *
              </label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Date *</label>
              <input
                type="date"
                required
                value={form.expense_date}
                onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Paid By</label>
              <input
                value={form.paid_by}
                onChange={(e) => setForm({ ...form, paid_by: e.target.value })}
                placeholder="Karwaan Petty Cash / Leader"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full border border-stone/25 bg-charcoal p-2.5 text-sm text-ivory"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Receipt Attachment (optional, max 5MB)
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-xs text-stone file:mr-3 file:border file:border-stone/30 file:bg-charcoal file:px-3 file:py-1.5 file:text-xs file:text-ivory"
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
              <Receipt className="h-3.5 w-3.5" /> {saving ? "Submitting…" : "Submit Expense"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmApprove)}
        onClose={() => setConfirmApprove(null)}
        onConfirm={handleApprove}
        loading={saving}
        title="Approve Expense"
        message={`Approve expense ${confirmApprove?.expense_reference} for ${formatINR(confirmApprove?.amount || 0)}? It will immediately be included in Profit & Loss expense totals.`}
        confirmLabel="Approve Expense"
      />

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject ${rejectTarget?.expense_reference}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReject} className="space-y-4">
          <textarea
            required
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Reason for rejection (e.g., missing receipt or duplicate claim)…"
            className="w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="min-h-[38px] border border-stone/25 px-4 text-xs text-stone uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[38px] border border-red-400/50 bg-red-900/75 px-4 text-xs font-semibold text-red-100 uppercase"
            >
              Confirm Reject
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
