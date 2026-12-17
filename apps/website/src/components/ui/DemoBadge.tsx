import { cn } from "@/lib/utils";

interface DemoBadgeProps {
  label?: string;
  tone?: "dark" | "forest";
  className?: string;
}

export function DemoBadge({
  label = "Demo Sample",
  tone = "dark",
  className,
}: DemoBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.16em] uppercase",
        tone === "dark"
          ? "border-gold/45 bg-charcoal/85 text-gold"
          : "border-gold/40 bg-forest/85 text-gold",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
