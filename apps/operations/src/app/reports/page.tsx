"use client";

import { Download, Printer } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/DataState";
import { useToast } from "@/components/ui/ToastContext";
import { apiFetch, downloadExportFile } from "@/lib/api";
import type { BatchItem, PaginatedResponse, TripItem } from "@/types/operations";

const REPORT_TYPES = [
  { id: "bookings", label: "Booking Report" },
  { id: "customers", label: "Customer Report" },
  { id: "trip_revenue", label: "Trip-wise Revenue" },
  { id: "batch_occupancy", label: "Batch-wise Occupancy" },
  { id: "payments", label: "Payment Report" },
  { id: "outstanding", label: "Outstanding Balance Report" },
  { id: "expenses", label: "Expense Report" },
  { id: "pnl", label: "Profit & Loss Report" },
  { id: "leader_performance", label: "Trek Leader Performance" },
  { id: "enquiry_conversion", label: "Enquiry Conversion Report" },
] as const;

interface ReportResponse {
  report_type: string;
  title: string;
  headers: string[];
  rows: (string | number)[][];
  row_count: number;
}

export default function ReportsPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [reportType, setReportType] = useState<string>("bookings");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [tripId, setTripId] = useState("");
  const [batchId, setBatchId] = useState("");

  const [trips, setTrips] = useState<TripItem[]>([]);
  const [batches, setBatches] = useState<BatchItem[]>([]);
  const [report, setReport] = useState<ReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildQuery = useCallback(
    (extra?: Record<string, string>) => {
      const params = new URLSearchParams({ type: reportType });
      if (dateFrom) params.set("date_from", dateFrom);
      if (dateTo) params.set("date_to", dateTo);
      if (tripId) params.set("trip", tripId);
      if (batchId) params.set("batch", batchId);
      if (extra) {
        Object.entries(extra).forEach(([k, v]) => params.set(k, v));
      }
      return params.toString();
    },
    [reportType, dateFrom, dateTo, tripId, batchId]
  );

  const loadMetadata = useCallback(async () => {
    try {
      const [tRes, bRes] = await Promise.all([
        apiFetch<PaginatedResponse<TripItem>>("/trips/"),
        apiFetch<PaginatedResponse<BatchItem>>("/batches/"),
      ]);
      setTrips(tRes.results);
      setBatches(bRes.results);
    } catch {
      // Optional filters; handled cleanly
    }
  }, []);

  const loadReport = useCallback(async () => {
    if (!user || user.role === "LEADER") return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ReportResponse>(`/reports/?${buildQuery()}`);
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run report");
    } finally {
      setLoading(false);
    }
  }, [user, buildQuery]);

  useEffect(() => {
    if (!user || user.role === "LEADER") return;
    const timer = setTimeout(() => {
      void loadMetadata();
    }, 0);
    return () => clearTimeout(timer);
  }, [user, loadMetadata]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadReport();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadReport]);

  async function handleExport(fmt: "csv" | "xlsx") {
    try {
      await downloadExportFile(
        `/reports/?${buildQuery({ export_format: fmt })}`,
        `karwaan-${reportType}-report.${fmt}`
      );
      notify(`Downloaded karwaan-${reportType}-report.${fmt}`, "success");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Export failed", "error");
    }
  }

  return (
    <AppShell
      title="Reports & Financial Analytics"
      subtitle="Live database reports across bookings, verified revenue, approved expenses, and conversions."
      actions={
        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleExport("csv")}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-stone/25 px-3.5 py-1.5 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport("xlsx")}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-gold bg-gold px-3.5 py-1.5 text-xs font-semibold text-charcoal uppercase hover:bg-[#efd662]"
          >
            <Download className="h-3.5 w-3.5" /> Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-1.5 border border-stone/25 px-3.5 py-1.5 text-xs text-ivory uppercase hover:border-gold hover:text-gold"
          >
            <Printer className="h-3.5 w-3.5" /> Print
          </button>
        </div>
      }
    >
      {/* Report Switcher */}
      <div className="no-print mb-5 flex flex-wrap gap-1.5 border border-stone/18 bg-surface p-4">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            type="button"
            onClick={() => setReportType(rt.id)}
            className={`min-h-[36px] border px-3 py-1.5 font-mono text-[11px] uppercase transition-colors ${
              reportType === rt.id
                ? "border-gold bg-gold/15 text-gold"
                : "border-stone/20 bg-charcoal/50 text-stone hover:text-ivory"
            }`}
          >
            {rt.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="no-print mb-6 grid grid-cols-1 gap-3 border border-stone/18 bg-surface p-4 md:grid-cols-4">
        <div>
          <label className="block font-mono text-[10px] text-stone uppercase">From Date</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] text-stone uppercase">To Date</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] text-stone uppercase">Trip</label>
          <select
            value={tripId}
            onChange={(e) => setTripId(e.target.value)}
            className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
          >
            <option value="">All Trips</option>
            {trips.map((t) => (
              <option key={t.id} value={String(t.id)}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] text-stone uppercase">Batch</label>
          <select
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            className="mt-1 min-h-[38px] w-full border border-stone/25 bg-charcoal px-2.5 text-xs text-ivory"
          >
            <option value="">All Batches</option>
            {batches.map((b) => (
              <option key={b.id} value={String(b.id)}>
                {b.batch_code}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <LoadingState label="Generating report from database…" />}
      {error && <ErrorState message={error} onRetry={loadReport} />}

      {!loading && !error && report && (
        <div className="border border-stone/18 bg-surface">
          <div className="flex items-center justify-between border-b border-stone/15 px-5 py-3.5">
            <h2 className="font-display text-2xl text-ivory">{report.title}</h2>
            <span className="font-mono text-xs text-stone">{report.row_count} record(s)</span>
          </div>

          {report.rows.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No matching records"
                description="Try clearing date, trip, or batch filters to view full results."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone/15 bg-forest/35 font-mono text-[10px] text-stone uppercase">
                    {report.headers.map((h) => (
                      <th key={h} className="px-4 py-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone/10">
                  {report.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-forest/20">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-3 text-ivory">
                          {cell ?? "—"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
