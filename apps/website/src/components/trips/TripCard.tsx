"use client";

import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { cn } from "@/lib/utils";
import type { Trip } from "@/types/trip";

interface TripCardProps {
  trip: Trip;
  tone?: "dark" | "light";
  index?: number;
}

export function TripCard({ trip, tone = "light", index = 0 }: TripCardProps) {
  const isDark = tone === "dark";
  const prefersReduced = useReducedMotion();

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? false : { opacity: 0, y: 22 }}
      whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.55,
        delay: Math.min(index * 0.08, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={prefersReduced ? undefined : { y: -4 }}
      className={cn(
        "group flex flex-col overflow-hidden border transition-colors duration-300",
        isDark
          ? "border-stone/18 bg-charcoal/80 hover:border-gold/50"
          : "border-forest/15 bg-ivory-soft/55 hover:border-forest/45 hover:shadow-lg hover:shadow-forest/5"
      )}
    >
      <Link
        href={`/trips/${trip.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden"
      >
        <Image
          src={trip.heroImage}
          alt={trip.heroImageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover object-[50%_40%] transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-charcoal/20 transition-opacity duration-300 group-hover:opacity-90"
        />
        <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
          <DemoBadge label="Demo Sample" tone="dark" />
        </div>
        <span className="absolute bottom-3.5 left-4 font-mono text-[11px] tracking-[0.18em] text-ivory/90 uppercase transition-transform duration-300 group-hover:translate-x-1">
          {trip.categoryLabel}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3 text-xs">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-mono uppercase tracking-wider",
              isDark ? "text-stone" : "text-stone-dark"
            )}
          >
            <MapPin className="h-3.5 w-3.5 text-gold-muted" aria-hidden="true" />
            {trip.region}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 font-mono uppercase tracking-wider",
              isDark ? "text-stone" : "text-stone-dark"
            )}
          >
            <Clock className="h-3.5 w-3.5 text-gold-muted" aria-hidden="true" />
            {trip.duration}
          </span>
        </div>

        <h3
          className={cn(
            "mt-4 font-display text-2xl font-medium leading-snug",
            isDark ? "text-ivory" : "text-forest"
          )}
        >
          <Link
            href={`/trips/${trip.slug}`}
            className="transition-colors hover:text-gold-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {trip.title}
          </Link>
        </h3>

        <p
          className={cn(
            "mt-3 line-clamp-3 flex-1 text-sm leading-relaxed",
            isDark ? "text-stone" : "text-forest/75"
          )}
        >
          {trip.shortDescription}
        </p>

        <div
          className={cn(
            "mt-6 flex items-center justify-between border-t pt-4 text-xs",
            isDark ? "border-stone/15" : "border-forest/12"
          )}
        >
          <div className="font-mono text-[11px] tracking-wider uppercase">
            <span className={isDark ? "text-stone/80" : "text-stone-dark"}>
              {trip.dateStatus}
            </span>
          </div>

          <Link
            href={`/trips/${trip.slug}`}
            className={cn(
              "inline-flex items-center gap-1.5 font-semibold tracking-[0.16em] uppercase transition-colors",
              isDark
                ? "text-gold hover:text-ivory"
                : "text-forest hover:text-gold-muted"
            )}
          >
            View Route
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
