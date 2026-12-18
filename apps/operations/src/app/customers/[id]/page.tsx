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
import type { BookingItem, CustomerItem, PaginatedResponse } from "@/types/operations";

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { notify } = useToast();

  const [customer, setCustomer] = useState<CustomerItem | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, bkRes] = await Promise.all([
        apiFetch<CustomerItem>(`/customers/${id}/`),
        apiFetch<PaginatedResponse<BookingItem>>(`/bookings/?customer=${id}`),
      ]);
      setCustomer(c);
      setBookings(bkRes.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load customer");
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
    if (!customer) return;
    setSaving(true);
    try {
      await apiFetch(`/customers/${customer.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          full_name: customer.full_name,
          phone: customer.phone,
          email: customer.email,
          city: customer.city,
          emergency_contact_name: customer.emergency_contact_name,
          emergency_contact_phone: customer.emergency_contact_phone,
          notes: customer.notes,
        }),
      });
      notify("Customer profile updated.", "success");
      loadData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title={customer ? customer.full_name : "Customer Profile"}
      subtitle={customer ? `${customer.phone} · ${customer.city || "City unknown"}` : ""}
      actions={
        <Link
          href="/customers"
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-stone/25 px-3.5 py-1.5 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Customers
        </Link>
      }
    >
      {loading && <LoadingState label="Loading customer CRM…" />}
      {error && <ErrorState message={error} onRetry={loadData} />}

      {!loading && !error && customer && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Total Bookings</span>
              <p className="mt-1 font-display text-3xl text-ivory">{customer.bookings_count}</p>
            </div>
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Trips Attended</span>
              <p className="mt-1 font-display text-3xl text-ivory">
                {customer.total_trips_attended}
              </p>
            </div>
            <div className="border border-stone/18 bg-surface p-4">
              <span className="font-mono text-[10px] text-stone uppercase">Total Paid</span>
              <p className="mt-1 font-display text-3xl text-gold">
                {formatINR(customer.total_amount_paid)}
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="border border-stone/18 bg-surface p-6">
            <div className="flex items-center justify-between border-b border-stone/15 pb-3">
              <h2 className="font-display text-xl text-ivory">Contact &amp; Emergency Details</h2>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-gold bg-gold px-4 py-1.5 text-xs font-semibold text-charcoal uppercase"
              >
                <Save className="h-3.5 w-3.5" /> {saving ? "Saving…" : "Save Profile"}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Full Name</label>
                <input
                  value={customer.full_name}
                  onChange={(e) => setCustomer({ ...customer, full_name: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Phone</label>
                <input
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">Email</label>
                <input
                  type="email"
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">City</label>
                <input
                  value={customer.city}
                  onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Emergency Name
                </label>
                <input
                  value={customer.emergency_contact_name}
                  onChange={(e) =>
                    setCustomer({ ...customer, emergency_contact_name: e.target.value })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-stone uppercase">
                  Emergency Phone
                </label>
                <input
                  value={customer.emergency_contact_phone}
                  onChange={(e) =>
                    setCustomer({ ...customer, emergency_contact_phone: e.target.value })
                  }
                  className="mt-1 min-h-[40px] w-full border border-stone/25 bg-charcoal px-3 text-sm text-ivory"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block font-mono text-[10px] text-stone uppercase">
                Communication &amp; CRM Notes
              </label>
              <textarea
                rows={3}
                value={customer.notes}
                onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                className="mt-1 w-full border border-stone/25 bg-charcoal p-3 text-sm text-ivory"
              />
            </div>
          </form>

          <div className="border border-stone/18 bg-surface p-6">
            <h2 className="font-display text-xl text-ivory">Booking History</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                    <th className="py-2 pr-3">Reference</th>
                    <th className="py-2 pr-3">Trip / Batch</th>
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
                      <td className="py-2.5 pr-3 text-ivory">
                        {bk.trip_title} ({bk.batch_code})
                      </td>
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
                        No bookings for this customer yet.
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
