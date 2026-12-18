"use client";

import { Download, Eye, Plus, Repeat, Search } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/DataState";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch, downloadExportFile, formatINR } from "@/lib/api";
import type { CustomerItem, PaginatedResponse } from "@/types/operations";

export default function CustomersPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [repeatOnly, setRepeatOnly] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    city: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    notes: "",
  });

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      const res = await apiFetch<PaginatedResponse<CustomerItem>>(
        `/customers/?${params.toString()}`
      );
      setCustomers(res.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load customers");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadCustomers();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadCustomers]);

  async function handleCreateCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim()) return;
    setSaving(true);
    try {
      await apiFetch("/customers/", {
        method: "POST",
        body: JSON.stringify(form),
      });
      notify("Customer added to CRM.", "success");
      setCreateOpen(false);
      setForm({
        full_name: "",
        phone: "",
        email: "",
        city: "",
        emergency_contact_name: "",
        emergency_contact_phone: "",
        notes: "",
      });
      loadCustomers();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to add customer", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleExport(fmt: "csv" | "xlsx") {
    try {
      await downloadExportFile(
        `/customers/export/?export_format=${fmt}`,
        `karwaan-customers.${fmt}`
      );
      notify(`Exported customers.${fmt}`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Export failed", "error");
    }
  }

  const visibleCustomers = repeatOnly ? customers.filter((c) => c.is_repeat) : customers;

  return (
    <AppShell
      title="Customer CRM"
      subtitle="Search trekker profiles, booking history, repeat travellers, and verified payments."
      actions={
        <div className="flex flex-wrap gap-2">
          {user?.role === "OWNER" && (
            <>
              <button
                type="button"
                onClick={() => handleExport("csv")}
                className="inline-flex min-h-[40px] items-center gap-1.5 border border-stone/25 px-3.5 py-2 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
              >
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
              <button
                type="button"
                onClick={() => handleExport("xlsx")}
                className="inline-flex min-h-[40px] items-center gap-1.5 border border-stone/25 px-3.5 py-2 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
              >
                <Download className="h-3.5 w-3.5" /> Excel
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 border border-gold bg-gold px-4 py-2 text-xs font-semibold tracking-wider text-charcoal uppercase"
          >
            <Plus className="h-4 w-4" /> Add Customer
          </button>
        </div>
      }
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-stone/18 bg-surface p-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, or city…"
            className="min-h-[42px] w-full border border-stone/25 bg-charcoal py-2 pr-3 pl-9 text-sm text-ivory"
          />
        </div>
        <button
          type="button"
          onClick={() => setRepeatOnly((prev) => !prev)}
          className={`inline-flex min-h-[42px] items-center gap-2 border px-4 text-xs uppercase ${
            repeatOnly
              ? "border-gold bg-gold/15 text-gold"
              : "border-stone/25 bg-charcoal text-stone hover:text-ivory"
          }`}
        >
          <Repeat className="h-3.5 w-3.5" /> Repeat Travellers Only
        </button>
      </div>

      {loading && <LoadingState label="Loading CRM profiles…" />}
      {error && <ErrorState message={error} onRetry={loadCustomers} />}
      {!loading && !error && visibleCustomers.length === 0 && (
        <EmptyState
          title="No customers match"
          description="Try clearing search filters or add a customer profile manually."
        />
      )}

      {!loading && !error && visibleCustomers.length > 0 && (
        <div className="overflow-x-auto border border-stone/18 bg-surface">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone/15 bg-forest/35 font-mono text-[10px] text-stone uppercase">
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Bookings</th>
                <th className="px-4 py-3">Total Paid</th>
                <th className="px-4 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone/10">
              {visibleCustomers.map((c) => (
                <tr key={c.id} className="hover:bg-forest/20">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ivory">{c.full_name}</span>
                      {c.is_repeat && (
                        <span className="border border-gold/40 bg-gold/15 px-1.5 py-0.5 font-mono text-[10px] text-gold uppercase">
                          Repeat
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono text-ivory">{c.phone}</p>
                    <p className="text-[11px] text-stone">{c.email || "No email"}</p>
                  </td>
                  <td className="px-4 py-3 text-stone">{c.city || "—"}</td>
                  <td className="px-4 py-3 font-mono text-ivory">
                    {c.bookings_count} ({c.total_trips_attended} confirmed/completed)
                  </td>
                  <td className="px-4 py-3 font-mono text-gold">
                    {formatINR(c.total_amount_paid)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/customers/${c.id}`}
                      className="inline-flex min-h-[32px] items-center gap-1 border border-stone/25 px-2.5 py-1 text-[11px] text-ivory hover:border-gold hover:text-gold"
                    >
                      <Eye className="h-3 w-3" /> View
                    </Link>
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
        title="Add Customer Profile"
        subtitle="Create a CRM record for repeat booking tracking and communication logs."
      >
        <form onSubmit={handleCreateCustomer} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Full Name *
              </label>
              <input
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Phone Number *
              </label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">City</label>
              <input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Emergency Contact Name
              </label>
              <input
                value={form.emergency_contact_name}
                onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })}
                className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] text-stone uppercase">
                Emergency Phone
              </label>
              <input
                value={form.emergency_contact_phone}
                onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })}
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
              className="min-h-[40px] border border-stone/25 px-4 py-2 text-xs text-stone uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] border border-gold bg-gold px-5 py-2 text-xs font-semibold text-charcoal uppercase"
            >
              {saving ? "Saving…" : "Save Customer"}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}
