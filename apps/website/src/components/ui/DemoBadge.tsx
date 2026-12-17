import { cn } from "@/lib/utils";

interface DemoBadgeProps {
  label?: string;
  tone?: "dark" | "light";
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
          ? "border-gold/40 bg-charcoal/80 text-gold"
          : "border-forest/25 bg-forest/5 text-forest",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}
    </span>
  );
}
