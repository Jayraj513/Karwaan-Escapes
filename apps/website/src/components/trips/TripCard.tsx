"use client";

import { ArrowUpRight, Clock, MapPin } from "lucide-react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import type { MouseEvent } from "react";
import { DemoBadge } from "@/components/ui/DemoBadge";
import { cn } from "@/lib/utils";
import type { Trip } from "@/types/trip";

interface TripCardProps {
  trip: Trip;
  tone?: "dark" | "forest";
  index?: number;
}

export function TripCard({ trip, tone = "dark", index = 0 }: TripCardProps) {
  const prefersReduced = useReducedMotion();

  const rotXRaw = useMotionValue(0);
  const rotYRaw = useMotionValue(0);
  const rotateX = useSpring(rotXRaw, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(rotYRaw, { stiffness: 220, damping: 24 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced || window.innerWidth < 1024) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotXRaw.set(-py * 5.5);
    rotYRaw.set(px * 6.5);
  };

  const handleMouseLeave = () => {
    rotXRaw.set(0);
    rotYRaw.set(0);
  };

  return (
    <div style={{ perspective: 950 }} className="h-full">
      <motion.article
        layout={!prefersReduced}
        initial={prefersReduced ? false : { opacity: 0, y: 24 }}
        whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{
          duration: 0.55,
          delay: Math.min(index * 0.08, 0.28),
          ease: [0.22, 1, 0.36, 1],
        }}
        style={prefersReduced ? undefined : { rotateX, rotateY }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className={cn(
          "group flex h-full flex-col overflow-hidden border backdrop-blur-md transition-colors duration-300 will-change-transform",
          tone === "forest"
            ? "border-stone/25 bg-forest/65 hover:border-gold/60"
            : "border-stone/25 bg-charcoal/70 hover:border-gold/60"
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
            className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-transparent to-charcoal/25 transition-opacity duration-300 group-hover:opacity-95"
          />
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <DemoBadge label="Demo Sample" tone="dark" />
          </div>
          <span className="absolute bottom-3.5 left-4 font-mono text-[11px] tracking-[0.18em] text-ivory/95 uppercase transition-transform duration-300 group-hover:translate-x-1">
            {trip.categoryLabel}
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-stone">
              <MapPin className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              {trip.region}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono uppercase tracking-wider text-stone">
              <Clock className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              {trip.duration}
            </span>
          </div>

          <h3 className="mt-4 font-display text-2xl font-medium leading-snug text-ivory">
            <Link
              href={`/trips/${trip.slug}`}
              className="transition-colors hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              {trip.title}
            </Link>
          </h3>

          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-stone">
            {trip.shortDescription}
          </p>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-stone/20 pt-4 text-xs">
            <div className="font-mono text-[11px] tracking-wider uppercase">
              <span className="text-stone/90">{trip.dateStatus}</span>
            </div>

            <Link
              href={`/trips/${trip.slug}`}
              className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold tracking-[0.16em] text-gold uppercase transition-colors hover:text-ivory"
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
    </div>
  );
}
