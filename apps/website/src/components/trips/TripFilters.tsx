"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { TripGrid } from "@/components/trips/TripGrid";
import { cn } from "@/lib/utils";
import type { ExperienceCategory, Trip, TripCategory } from "@/types/trip";

interface TripFiltersProps {
  trips: Trip[];
  categories: ExperienceCategory[];
}

export function TripFilters({ trips, categories }: TripFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const activeCategory = (searchParams.get("category") || "all") as
    | TripCategory
    | "all";

  const filteredTrips =
    activeCategory === "all"
      ? trips
      : trips.filter((trip) => trip.category === activeCategory);

  const handleSelect = (category: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category === "all") {
      params.delete("category");
    } else {
      params.set("category", category);
    }
    const query = params.toString();
    router.replace(query ? `/trips?${query}` : "/trips", { scroll: false });
  };

  const tabs = [
    { id: "all", label: `All Experiences (${trips.length})` },
    ...categories.map((cat) => ({
      id: cat.slug,
      label: `${cat.title} (${trips.filter((t) => t.category === cat.slug).length})`,
    })),
  ];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter trips by experience category"
        className="flex flex-wrap items-center gap-2.5 border-b editorial-rule pb-6"
      >
        {tabs.map((tab) => {
          const isSelected = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleSelect(tab.id)}
              className={cn(
                "relative min-h-[44px] border px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.18em] uppercase transition-colors",
                isSelected
                  ? "border-gold text-charcoal"
                  : "border-stone/25 bg-forest/30 text-ivory/90 hover:border-gold/60 hover:text-gold"
              )}
            >
              {isSelected && (
                <motion.span
                  layoutId={prefersReduced ? undefined : "trip-filter-pill"}
                  transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  className="absolute inset-0 bg-gold"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-10">
        <TripGrid trips={filteredTrips} tone="forest" />
      </div>
    </div>
  );
}
