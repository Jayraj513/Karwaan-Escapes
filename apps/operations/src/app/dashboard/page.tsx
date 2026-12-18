"use client";

import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileSpreadsheet,
  IndianRupee,
  MessageSquare,
  Mountain,
  Receipt,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { BarChartCard, PnLChartCard } from "@/components/ui/Charts";
import { ErrorState, LoadingState } from "@/components/ui/DataState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { apiFetch, formatINR } from "@/lib/api";
import { formatTripDateRange } from "@/lib/dates";
import type { DashboardData } from "@/types/operations";

const PRESETS = [
  { id: "all", label: "All Time" },
  { id: "today", label: "Today" },
  { id: "7d", label: "Last 7 Days" },
  { id: "30d", label: "Last 30 Days" },
  { id: "this_month", label: "This Month" },
  { id: "last_month", label: "Last Month" },
  { id: "custom", label: "Custom" },
] as const;

export default function DashboardPage() {
  const { user } = useAuth();
  const [preset, setPreset] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!user || user.role === "LEADER") return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ preset });
      if (preset === "custom" && dateFrom && dateTo) {
        params.set("date_from", dateFrom);
        params.set("date_to", dateTo);
      }
      const res = await apiFetch<DashboardData>(`/dashboard/?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [user, preset, dateFrom, dateTo]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadDashboard();
    }, 0);
    return () => clearTimeout(id);
  }, [loadDashboard]);

  if (user?.role === "LEADER") {
    return (
      <AppShell title="Operations Dashboard">
        <ErrorState message="Trek Leaders use the dedicated Leader Portal workspace." />
      </AppShell>
    );
  }

  return (
    <AppShell
      title="Operations Overview"
      subtitle="Live metrics computed from verified payments, approved expenses, active batches, and enquiries."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/bookings"
            className="inline-flex min-h-[38px] items-center border border-gold bg-gold px-4 py-1.5 text-xs font-semibold tracking-wider text-charcoal uppercase hover:bg-[#efd662]"
          >
            New Booking
          </Link>
          <Link
            href="/reports"
            className="inline-flex min-h-[38px] items-center border border-stone/25 px-4 py-1.5 text-xs font-medium tracking-wider text-ivory uppercase hover:border-gold hover:text-gold"
          >
            Reports &amp; Exports
          </Link>
        </div>
      }
    >
      {/* Date Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border border-stone/18 bg-surface p-4">
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPreset(p.id)}
              className={`min-h-[36px] border px-3 py-1.5 font-mono text-[11px] uppercase transition-colors ${
                preset === p.id
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-stone/20 bg-charcoal/50 text-stone hover:border-stone/40 hover:text-ivory"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {preset === "custom" && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="Start date"
              className="min-h-[36px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory focus:border-gold focus:outline-none"
            />
            <span className="text-xs text-stone">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="End date"
              className="min-h-[36px] border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory focus:border-gold focus:outline-none"
            />
          </div>
        )}
      </div>

      {loading && <LoadingState label="Computing live analytics…" />}
      {error && <ErrorState message={error} onRetry={loadDashboard} />}

      {!loading && !error && data && (
        <div className="space-y-8">
          {/* 11 Primary KPI Cards + Booked Value */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <KpiCard
              label="Total Revenue (Verified)"
              value={formatINR(data.kpis.total_revenue)}
              hint={`Booking value: ${formatINR(data.kpis.total_booking_value)}`}
              icon={IndianRupee}
              highlight
            />
            <KpiCard
              label="Outstanding Payments"
              value={formatINR(data.kpis.outstanding_payments)}
              hint="Across uncancelled bookings"
              icon={CreditCard}
            />
            <KpiCard
              label="Total Expenses (Approved)"
              value={formatINR(data.kpis.total_expenses)}
              hint="Pending items excluded"
              icon={Receipt}
            />
            <KpiCard
              label="Estimated Profit"
              value={formatINR(data.kpis.estimated_profit)}
              hint="Verified revenue − approved expenses"
              icon={TrendingUp}
              highlight={data.kpis.estimated_profit >= 0}
            />

            <KpiCard
              label="Total Trips"
              value={String(data.kpis.total_trips)}
              hint={`${data.kpis.upcoming_trips} trips with upcoming batches`}
              icon={Mountain}
            />
            <KpiCard
              label="Active Batches"
              value={String(data.kpis.active_batches)}
              hint="Open / Upcoming / Almost Full"
              icon={CalendarClock}
            />
            <KpiCard
              label="Total Bookings"
              value={String(data.kpis.total_bookings)}
              hint={`${data.kpis.confirmed_bookings} confirmed`}
              icon={FileSpreadsheet}
            />
            <KpiCard
              label="Pending Enquiries"
              value={String(data.kpis.pending_enquiries)}
              hint="New / Contacted / Follow-up"
              icon={MessageSquare}
            />
            <KpiCard
              label="Total Customers"
              value={String(data.kpis.total_customers)}
              hint="Unique CRM profiles"
              icon={Users}
            />
            <KpiCard
              label="Upcoming Trips"
              value={String(data.kpis.upcoming_trips)}
              hint="Distinct scheduled trips"
              icon={CheckCircle2}
            />
            <KpiCard
              label="Confirmed Bookings"
              value={String(data.kpis.confirmed_bookings)}
              hint="Verified & seat-locked"
              icon={CheckCircle2}
            />

            {/* Pending Approvals Attention Card */}
            <div className="border border-gold/30 bg-forest/35 p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-wider text-gold uppercase">
                  Pending Approvals
                </span>
                <AlertCircle className="h-4 w-4 text-gold" />
              </div>
              <div className="mt-3 space-y-1.5 text-xs text-ivory">
                <Link href="/payments" className="flex justify-between hover:text-gold">
                  <span>Payments to verify</span>
                  <span className="font-mono font-semibold text-gold">
                    {data.sections.pending_approvals.payments_awaiting_verification}
                  </span>
                </Link>
                <Link href="/expenses" className="flex justify-between hover:text-gold">
                  <span>Expenses to approve</span>
                  <span className="font-mono font-semibold text-gold">
                    {data.sections.pending_approvals.expenses_awaiting_approval}
                  </span>
                </Link>
                <Link href="/batches" className="flex justify-between hover:text-gold">
                  <span>Unassigned batches</span>
                  <span className="font-mono font-semibold text-gold">
                    {data.sections.pending_approvals.unassigned_upcoming_batches}
                  </span>
                </Link>
              </div>
            </div>
          </div>

          {/* 7 Charts */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <PnLChartCard data={data.charts.monthly_pnl} />
            <BarChartCard
              title="Monthly Verified Revenue"
              subtitle="Only verified payments counted"
              isCurrency
              data={data.charts.monthly_revenue.map((m) => ({
                label: m.month,
                value: m.value,
              }))}
            />
            <BarChartCard
              title="Monthly Bookings"
              subtitle="Bookings created per month"
              data={data.charts.monthly_bookings.map((m) => ({
                label: m.month,
                value: m.count,
              }))}
              accentColor="#10b981"
            />
            <BarChartCard
              title="Trip-wise Revenue"
              subtitle="Verified collections by expedition"
              isCurrency
              data={data.charts.trip_revenue.map((t) => ({
                label: t.trip,
                value: t.revenue,
              }))}
            />
            <BarChartCard
              title="Batch Occupancy (%)"
              subtitle="Active departure seat fill rate"
              data={data.charts.batch_occupancy.map((b) => ({
                label: b.batch,
                value: b.occupancy_pct,
                hint: `${b.booked}/${b.capacity}`,
              }))}
              accentColor="#2563eb"
            />
            <BarChartCard
              title="Expense Breakdown"
              subtitle="Approved operational expenses"
              isCurrency
              data={data.charts.expense_breakdown.map((e) => ({
                label: e.category,
                value: e.amount,
              }))}
              accentColor="#dc2626"
            />
            <BarChartCard
              title="Enquiry Conversion Funnel"
              subtitle="Current status distribution"
              data={data.charts.enquiry_conversion.map((c) => ({
                label: c.status,
                value: c.count,
              }))}
            />

            {/* Popular Trips Summary Card paired alongside 7th chart */}
            <div className="border border-stone/18 bg-surface p-5">
              <div className="flex items-center justify-between border-b border-stone/12 pb-3">
                <div>
                  <h3 className="font-display text-xl font-medium text-ivory">
                    Popular Trips
                  </h3>
                  <p className="text-xs text-stone">Ranked by active bookings</p>
                </div>
                <Link href="/trips" className="font-mono text-[11px] text-gold hover:underline">
                  View All →
                </Link>
              </div>
              <div className="mt-4 divide-y divide-stone/12">
                {data.sections.popular_trips.length === 0 ? (
                  <p className="py-8 text-center text-xs text-stone">No trip bookings yet.</p>
                ) : (
                  data.sections.popular_trips.map((t) => (
                    <Link
                      key={t.id}
                      href={`/trips/${t.id}`}
                      className="flex items-center justify-between py-3 transition-colors hover:text-gold"
                    >
                      <div>
                        <p className="text-sm font-medium text-ivory">{t.title}</p>
                        <p className="text-xs text-stone">
                          {t.destination} · {formatTripDateRange(t.start_date, t.end_date)}
                          {t.duration_label ? ` (${t.duration_label})` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge value={t.status} />
                        <span className="font-mono text-xs text-gold">
                          {t.bookings_total} bookings
                        </span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Live Operational Sections: Recent Bookings, Enquiries, Schedule, Payments */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Recent Bookings */}
            <div className="border border-stone/18 bg-surface p-5">
              <div className="flex items-center justify-between border-b border-stone/12 pb-3">
                <h3 className="font-display text-xl font-medium text-ivory">
                  Recent Bookings
                </h3>
                <Link href="/bookings" className="font-mono text-[11px] text-gold hover:underline">
                  Manage →
                </Link>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                      <th className="py-2 pr-3">Ref</th>
                      <th className="py-2 pr-3">Customer</th>
                      <th className="py-2 pr-3">Trip</th>
                      <th className="py-2 pr-3">Paid / Total</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone/10">
                    {data.sections.recent_bookings.map((b) => (
                      <tr key={b.id} className="hover:bg-forest/20">
                        <td className="py-2.5 pr-3 font-mono text-gold">
                          <Link href={`/bookings/${b.id}`} className="hover:underline">
                            {b.booking_reference}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 text-ivory">{b.customer_name}</td>
                        <td className="py-2.5 pr-3 text-stone">{b.trip_title}</td>
                        <td className="py-2.5 pr-3 font-mono text-ivory">
                          {formatINR(b.amount_paid)} / {formatINR(b.total_amount)}
                        </td>
                        <td className="py-2.5">
                          <StatusBadge value={b.status} />
                        </td>
                      </tr>
                    ))}
                    {data.sections.recent_bookings.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-stone">
                          No recent bookings.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Enquiries */}
            <div className="border border-stone/18 bg-surface p-5">
              <div className="flex items-center justify-between border-b border-stone/12 pb-3">
                <h3 className="font-display text-xl font-medium text-ivory">
                  Recent Enquiries
                </h3>
                <Link href="/enquiries" className="font-mono text-[11px] text-gold hover:underline">
                  Manage →
                </Link>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone/15 font-mono text-[10px] text-stone uppercase">
                      <th className="py-2 pr-3">Ref</th>
                      <th className="py-2 pr-3">Lead</th>
                      <th className="py-2 pr-3">Trip</th>
                      <th className="py-2 pr-3">Pax</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone/10">
                    {data.sections.recent_enquiries.map((e) => (
                      <tr key={e.id} className="hover:bg-forest/20">
                        <td className="py-2.5 pr-3 font-mono text-gold">{e.reference_code}</td>
                        <td className="py-2.5 pr-3 text-ivory">
                          {e.customer_name}
                          <div className="text-[11px] text-stone">{e.phone}</div>
                        </td>
                        <td className="py-2.5 pr-3 text-stone">
                          {e.interested_trip_name || "General"}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-ivory">{e.participant_count}</td>
                        <td className="py-2.5">
                          <StatusBadge value={e.status} />
                        </td>
                      </tr>
                    ))}
                    {data.sections.recent_enquiries.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-stone">
                          No enquiries yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Upcoming Trek Schedule */}
            <div className="border border-stone/18 bg-surface p-5">
              <div className="flex items-center justify-between border-b border-stone/12 pb-3">
                <h3 className="font-display text-xl font-medium text-ivory">
                  Upcoming Trek Schedule
                </h3>
                <Link href="/batches" className="font-mono text-[11px] text-gold hover:underline">
                  All Batches →
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {data.sections.upcoming_schedule.map((batch) => (
                  <Link
                    key={batch.id}
                    href={`/batches/${batch.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 border border-stone/12 bg-charcoal/45 px-3.5 py-2.5 text-xs hover:border-gold/40"
                  >
                    <div>
                      <p className="font-medium text-ivory">
                        {batch.trip_title}{" "}
                        <span className="font-mono text-gold">({batch.batch_code})</span>
                      </p>
                      <p className="text-[11px] text-stone">
                        Departs {batch.departure_date} · Leader: {batch.leader_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-ivory">
                        {batch.booked_seats}/{batch.max_capacity} seats
                      </span>
                      <StatusBadge value={batch.status} />
                    </div>
                  </Link>
                ))}
                {data.sections.upcoming_schedule.length === 0 && (
                  <p className="py-6 text-center text-xs text-stone">
                    No upcoming departures scheduled.
                  </p>
                )}
              </div>
            </div>

            {/* Recent Payments */}
            <div className="border border-stone/18 bg-surface p-5">
              <div className="flex items-center justify-between border-b border-stone/12 pb-3">
                <h3 className="font-display text-xl font-medium text-ivory">
                  Recent Payments
                </h3>
                <Link href="/payments" className="font-mono text-[11px] text-gold hover:underline">
                  Verify Payments →
                </Link>
              </div>
              <div className="mt-3 space-y-2.5">
                {data.sections.recent_payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 border border-stone/12 bg-charcoal/45 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-medium text-ivory">
                        {p.customer_name}{" "}
                        <span className="font-mono text-stone">({p.booking_reference})</span>
                      </p>
                      <p className="text-[11px] text-stone">
                        {p.payment_reference} · {p.method} · {p.payment_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-gold">
                        {formatINR(p.amount)}
                      </span>
                      <StatusBadge value={p.status} />
                    </div>
                  </div>
                ))}
                {data.sections.recent_payments.length === 0 && (
                  <p className="py-6 text-center text-xs text-stone">
                    No payment records yet.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  highlight = false,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
}) {
  return (
    <div
      className={`border p-5 ${
        highlight
          ? "border-gold/35 bg-forest/35"
          : "border-stone/18 bg-surface"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-wider text-stone uppercase">
          {label}
        </span>
        <Icon className={`h-4 w-4 ${highlight ? "text-gold" : "text-stone/75"}`} />
      </div>
      <p className="mt-2 font-display text-3xl font-medium text-ivory">{value}</p>
      {hint && <p className="mt-1 text-xs text-stone">{hint}</p>}
    </div>
  );
}
