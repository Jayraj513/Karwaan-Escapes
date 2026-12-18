"use client";

import {
  CheckCircle2,
  CreditCard,
  Plus,
  RefreshCcw,
  Search,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/DataState";
import { Modal } from "@/components/ui/Modal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch, formatINR } from "@/lib/api";
import type { BookingItem, PaginatedResponse, PaymentItem } from "@/types/operations";

export default function PaymentsPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [methodFilter, setMethodFilter] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    payment: PaymentItem;
    action: "verify" | "mark_failed" | "refund";
  } | null>(null);

  const [form, setForm] = useState({
    booking: "",
    amount: "",
    payment_date: new Date().toISOString().slice(0, 10),
    method: "UPI",
    transaction_reference: "",
    notes: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter) params.set("status", statusFilter);
      if (methodFilter) params.set("method", methodFilter);

      const [pRes, bRes] = await Promise.all([
        apiFetch<PaginatedResponse<PaymentItem>>(`/payments/?${params.toString()}`),
        apiFetch<PaginatedResponse<BookingItem>>("/bookings/"),
      ]);
      setPayments(pRes.results);
      const activeBookings = bRes.results.filter((b) => b.status !== "CANCELLED");
      setBookings(activeBookings);
      setForm((prev) => ({
        ...prev,
        booking: prev.booking || (activeBookings[0] ? String(activeBookings[0].id) : ""),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, methodFilter]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadData]);

  async function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    const bookingObj = bookings.find((b) => String(b.id) === form.booking);
    if (!bookingObj || !form.amount) {
      notify("Select a booking and enter the payment amount.", "error");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/payments/", {
        method: "POST",
        body: JSON.stringify({
          booking: bookingObj.id,
          customer: bookingObj.customer,
          amount: Number(form.amount).toFixed(2),
          payment_date: form.payment_date,
          method: form.method,
          transaction_reference: form.transaction_reference.trim(),
          notes: form.notes.trim(),
        }),
      });
      notify(
        "Payment recorded as Submitted. Verify it after checking bank/UPI statement.",
        "success"
      );
      setCreateOpen(false);
      setForm((prev) => ({
        ...prev,
        amount: "",
        transaction_reference: "",
        notes: "",
      }));
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to record payment", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmAction() {
    if (!confirmAction) return;
    setSaving(true);
    try {
      await apiFetch(`/payments/${confirmAction.payment.id}/${confirmAction.action}/`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      notify(
        `Payment ${confirmAction.payment.payment_reference} updated (${confirmAction.action}).`,
        "success"
      );
      setConfirmAction(null);
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Payment action failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Payment Ledger & Verification"
      subtitle="Manual UPI, bank transfer, and cash tracking. Only Verified payments count toward collected revenue."
      actions={
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase hover:bg-[#efd662]"
        >
          <Plus className="h-4 w-4" /> Record Payment
        </button>
      }
    >
      <div className="mb-6 grid grid-cols-1 gap-3 border border-stone/18 bg-surface p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search payment ref, UTR, booking ref, or customer…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
        >
          <option value="">All Statuses</option>
          <option value="SUBMITTED">Submitted (Awaiting Verification)</option>
          <option value="PENDING">Pending</option>
          <option value="VERIFIED">Verified</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
        <select
          aria-label="Filter by payment method"
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          className="min-h-[42px] border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
        >
          <option value="">All Methods</option>
          <option value="UPI">UPI</option>
          <option value="BANK_TRANSFER">Bank Transfer</option>
          <option value="CASH">Cash</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      {loading && <LoadingState label="Loading payment ledger…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}
      {!loading && !error && payments.length === 0 && (
        <EmptyState
          title="No payments recorded"
          description="Record manual UPI, bank transfer, or cash advances against any booking."
        />
      )}

      {!loading && !error && payments.length > 0 && (
        <div className="overflow-x-auto border border-stone/18 bg-surface">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone/15 bg-forest/35 font-mono text-[10px] text-stone uppercase">
                <th className="px-4 py-3">Payment ID</th>
                <th className="px-4 py-3">Booking / Customer</th>
                <th className="px-4 py-3">Date &amp; Method</th>
                <th className="px-4 py-3">Transaction Ref</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone/10">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-forest/20">
                  <td className="px-4 py-3 font-mono font-semibold text-gold">
                    {p.payment_reference}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ivory">{p.customer_name}</p>
                    <p className="font-mono text-[11px] text-stone">
                      {p.booking_reference} · {p.trip_title}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-stone">
                    <span className="font-mono text-ivory">{p.payment_date}</span>
                    <div className="text-[11px]">{p.method}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-stone">
                    {p.transaction_reference || "—"}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-gold">
                    {formatINR(p.amount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge value={p.status} />
                    {p.verified_by_name && (
                      <div className="mt-1 text-[10px] text-stone">
                        by {p.verified_by_name}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {(p.status === "PENDING" || p.status === "SUBMITTED") && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({ payment: p, action: "verify" })
                            }
                            className="inline-flex min-h-[32px] items-center gap-1 border border-emerald-400/40 bg-emerald-950/50 px-2.5 py-1 text-[11px] text-emerald-200 hover:bg-emerald-900"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Verify
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmAction({ payment: p, action: "mark_failed" })
                            }
                            className="inline-flex min-h-[32px] items-center gap-1 border border-red-400/35 px-2.5 py-1 text-[11px] text-red-300 hover:bg-red-950/50"
                          >
                            <XCircle className="h-3 w-3" /> Fail
                          </button>
                        </>
                      )}
                      {p.status === "VERIFIED" && (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmAction({ payment: p, action: "refund" })
                          }
                          className="inline-flex min-h-[32px] items-center gap-1 border border-stone/25 px-2.5 py-1 text-[11px] text-stone hover:border-amber-400 hover:text-amber-300"
                        >
                          <RefreshCcw className="h-3 w-3" /> Refund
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
        title="Record Manual Payment"
        subtitle="New records enter as Submitted and require authorized verification before confirming a booking."
      >
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">
              Booking *
            </label>
            <select
              required
              value={form.booking}
              onChange={(e) => setForm({ ...form, booking: e.target.value })}
              className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
            >
              {bookings.map((b) => (
                <option key={b.id} value={String(b.id)}>
                  {b.booking_reference} · {b.customer_name} (Bal:{" "}
                  {formatINR(b.remaining_balance)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              <label className="block font-mono text-[10px] text-stone uppercase">
                Payment Date *
              </label>
              <input
                type="date"
                required
                value={form.payment_date}
                onChange={(e) => setForm({ ...form, payment_date: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              >
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CASH">Cash</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                UTR / Transaction Reference
              </label>
              <input
                value={form.transaction_reference}
                onChange={(e) => setForm({ ...form, transaction_reference: e.target.value })}
                placeholder="UPI-40918273"
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] text-stone uppercase">Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="mt-1 w-full border border-stone/25 bg-charcoal p-2.5 text-sm text-ivory"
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
              <CreditCard className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Record Payment"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        loading={saving}
        destructive={confirmAction?.action !== "verify"}
        title={
          confirmAction?.action === "verify"
            ? "Verify Payment"
            : confirmAction?.action === "mark_failed"
              ? "Mark Payment Failed"
              : "Mark Payment Refunded"
        }
        message={
          confirmAction?.action === "verify"
            ? `Confirm that ${formatINR(confirmAction.payment.amount)} (${confirmAction.payment.payment_reference}) has settled in the bank/UPI account? This updates the booking balance and seat confirmation.`
            : `Update payment ${confirmAction?.payment.payment_reference} to ${confirmAction?.action === "mark_failed" ? "FAILED" : "REFUNDED"}?`
        }
        confirmLabel={
          confirmAction?.action === "verify"
            ? "Verify Payment"
            : confirmAction?.action === "mark_failed"
              ? "Mark Failed"
              : "Confirm Refund"
        }
      />
    </AppShell>
  );
}
