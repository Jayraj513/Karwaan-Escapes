import { cn } from "@/lib/utils";

const STATUS_MAP: Record<string, string> = {
  PUBLISHED: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
  OPEN: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
  CONFIRMED: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
  VERIFIED: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
  APPROVED: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
  PAID: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
  CONVERTED: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",
  COMPLETED: "border-sky-400/40 bg-sky-950/60 text-sky-200",
  PRESENT: "border-emerald-400/40 bg-emerald-950/60 text-emerald-200",

  NEW: "border-gold/50 bg-gold/15 text-gold",
  UPCOMING: "border-gold/45 bg-gold/10 text-gold",
  ALMOST_FULL: "border-amber-400/45 bg-amber-950/60 text-amber-200",
  PENDING_PAYMENT: "border-amber-400/45 bg-amber-950/60 text-amber-200",
  PARTIAL: "border-amber-400/45 bg-amber-950/60 text-amber-200",
  SUBMITTED: "border-amber-400/45 bg-amber-950/60 text-amber-200",
  PENDING: "border-amber-400/45 bg-amber-950/60 text-amber-200",
  FOLLOW_UP: "border-amber-400/45 bg-amber-950/60 text-amber-200",
  CONTACTED: "border-sky-400/40 bg-sky-950/60 text-sky-200",

  DRAFT: "border-stone/35 bg-charcoal/80 text-stone",
  UNPUBLISHED: "border-stone/35 bg-charcoal/80 text-stone",
  CLOSED: "border-stone/35 bg-charcoal/80 text-stone",
  UNPAID: "border-stone/35 bg-charcoal/80 text-stone",

  FULL: "border-red-400/40 bg-red-950/60 text-red-200",
  CANCELLED: "border-red-400/40 bg-red-950/60 text-red-200",
  REJECTED: "border-red-400/40 bg-red-950/60 text-red-200",
  FAILED: "border-red-400/40 bg-red-950/60 text-red-200",
  ABSENT: "border-red-400/40 bg-red-950/60 text-red-200",
  NOT_INTERESTED: "border-red-400/40 bg-red-950/60 text-red-200",
  ARCHIVED: "border-stone/25 bg-charcoal/60 text-stone/75",
  REFUNDED: "border-purple-400/40 bg-purple-950/60 text-purple-200",
};

export function StatusBadge({
  status,
  value,
  className,
}: {
  status?: string;
  value?: string;
  className?: string;
}) {
  const label = status ?? value ?? "UNKNOWN";
  const style =
    STATUS_MAP[label] || "border-stone/30 bg-charcoal/70 text-stone";
  return (
    <span
      className={cn(
        "inline-flex items-center border px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.14em] uppercase",
        style,
        className
      )}
    >
      {label.replaceAll("_", " ")}
    </span>
  );
}
