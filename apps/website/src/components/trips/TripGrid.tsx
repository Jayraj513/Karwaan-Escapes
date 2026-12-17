"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { TripCard } from "@/components/trips/TripCard";
import type { Trip } from "@/types/trip";

interface TripGridProps {
  trips: Trip[];
  tone?: "dark" | "light";
}

export function TripGrid({ trips, tone = "light" }: TripGridProps) {
  const prefersReduced = useReducedMotion();

  if (trips.length === 0) {
    return (
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`border p-10 text-center ${
          tone === "dark"
            ? "border-stone/20 bg-charcoal/50 text-stone"
            : "border-forest/15 bg-ivory-soft text-forest/80"
        }`}
      >
        <p className="font-display text-2xl">
          No demo routes in this category yet.
        </p>
        <p className="mt-2 text-sm">
          Try viewing all categories or submit an enquiry for upcoming plans.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {trips.map((trip, idx) => (
          <TripCard key={trip.id} trip={trip} tone={tone} index={idx} />
        ))}
      </AnimatePresence>
    </div>
  );
}
