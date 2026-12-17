"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import type { TripItineraryDay } from "@/types/trip";

interface ItineraryTimelineProps {
  itinerary: TripItineraryDay[];
}

export function ItineraryTimeline({ itinerary }: ItineraryTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 55%"],
  });

  const scaleY = useTransform(scrollYProgress, [0, 1], [0.08, 1]);

  return (
    <div ref={containerRef} className="relative pl-6 sm:pl-8">
      {/* Static base track */}
      <div
        aria-hidden="true"
        className="absolute bottom-2 left-0 top-2 w-px bg-forest/15"
      />
      {/* Scroll-driven golden progress line */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          style={{ scaleY }}
          className="absolute bottom-2 left-0 top-2 w-px origin-top bg-gold-muted"
        />
      )}

      <div className="space-y-8">
        {itinerary.map((step, idx) => (
          <ScrollReveal key={step.day} direction="left" delay={idx * 0.08}>
            <article className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border border-forest bg-gold sm:-left-[37px]"
              />
              <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-gold-muted uppercase">
                {step.day}
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-medium text-forest">
                {step.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-forest/80">
                {step.summary}
              </p>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
