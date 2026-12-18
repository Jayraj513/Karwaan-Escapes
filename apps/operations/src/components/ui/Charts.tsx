"use client";

import { formatINR } from "@/lib/api";

interface BarPoint {
  label: string;
  value: number;
  hint?: string;
}

export function BarChartCard({
  title,
  subtitle,
  data,
  isCurrency = false,
  accentColor = "#E7C943",
}: {
  title: string;
  subtitle?: string;
  data: BarPoint[];
  isCurrency?: boolean;
  accentColor?: string;
}) {
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="border border-stone/18 bg-surface p-5">
      <div className="flex items-baseline justify-between gap-3 border-b border-stone/12 pb-3">
        <div>
          <h3 className="font-display text-xl font-medium text-ivory">{title}</h3>
          {subtitle && <p className="text-xs text-stone">{subtitle}</p>}
        </div>
      </div>

      {data.length === 0 ? (
        <p className="py-10 text-center text-xs text-stone">No records in selected range.</p>
      ) : (
        <div className="mt-5 space-y-3">
          {data.map((pt) => {
            const pct = Math.max((pt.value / maxVal) * 100, pt.value > 0 ? 4 : 0);
            return (
              <div key={pt.label} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-ivory/90">{pt.label}</span>
                  <span className="font-mono text-stone">
                    {isCurrency ? formatINR(pt.value) : pt.value}
                    {pt.hint ? ` (${pt.hint})` : ""}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden bg-charcoal">
                  <div
                    className="h-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function PnLChartCard({
  data,
}: {
  data: { month: string; revenue: number; expenses: number; profit: number }[];
}) {
  const maxVal = Math.max(
    ...data.flatMap((d) => [d.revenue, d.expenses, Math.abs(d.profit)]),
    1
  );

  return (
    <div className="border border-stone/18 bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone/12 pb-3">
        <div>
          <h3 className="font-display text-xl font-medium text-ivory">
            Monthly Profit &amp; Loss
          </h3>
          <p className="text-xs text-stone">
            Verified revenue vs. approved expenses
          </p>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] uppercase">
          <span className="inline-flex items-center gap-1.5 text-gold">
            <span className="h-2 w-2 bg-[#e7c943]" /> Revenue
          </span>
          <span className="inline-flex items-center gap-1.5 text-red-300">
            <span className="h-2 w-2 bg-red-500" /> Expenses
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-300">
            <span className="h-2 w-2 bg-emerald-500" /> Profit
          </span>
        </div>
      </div>

      {data.length === 0 ? (
        <p className="py-10 text-center text-xs text-stone">No financial activity yet.</p>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((row) => (
            <div key={row.month} className="border border-stone/12 bg-charcoal/60 p-3.5">
              <p className="font-mono text-xs text-gold">{row.month}</p>
              <div className="mt-2.5 space-y-1.5 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-stone">Revenue</span>
                  <span className="font-mono text-ivory">{formatINR(row.revenue)}</span>
                </div>
                <div className="h-1.5 bg-surface">
                  <div
                    className="h-full bg-[#e7c943]"
                    style={{ width: `${(row.revenue / maxVal) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between">
                  <span className="text-stone">Expenses</span>
                  <span className="font-mono text-red-200">{formatINR(row.expenses)}</span>
                </div>
                <div className="h-1.5 bg-surface">
                  <div
                    className="h-full bg-red-500"
                    style={{ width: `${(row.expenses / maxVal) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between border-t border-stone/15 pt-1.5">
                  <span className="text-stone">Est. Profit</span>
                  <span
                    className={`font-mono font-semibold ${
                      row.profit >= 0 ? "text-emerald-300" : "text-red-300"
                    }`}
                  >
                    {formatINR(row.profit)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
