"use client";

import { ArrowLeft, Clock, Compass, MapPin } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { AtmosphericBackground } from "@/components/atmosphere/AtmosphericBackground";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Container } from "@/components/ui/Container";
import { DemoBadge } from "@/components/ui/DemoBadge";
import type { Trip } from "@/types/trip";

interface TripDetailsHeroProps {
  trip: Trip;
}

const difficultyLevels: Record<string, number> = {
  Easy: 34,
  Moderate: 68,
  Challenging: 100,
  "To Be Confirmed": 50,
};

export function TripDetailsHero({ trip }: TripDetailsHeroProps) {
  const prefersReduced = useReducedMotion();
  const levelPercent = difficultyLevels[trip.difficulty] ?? 50;

  return (
    <section className="relative overflow-hidden border-b border-stone/20 bg-charcoal/35 pb-[clamp(2.5rem,5vw,4.5rem)] pt-[clamp(6.5rem,11vw,9.5rem)] text-ivory">
      <div className="pointer-events-none absolute inset-0">
        <ParallaxImage
          src={trip.heroImage}
          alt={trip.heroImageAlt}
          priority
          offset={24}
          sizes="100vw"
          imageClassName="object-[50%_42%] opacity-30"
          className="h-full w-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/55 to-forest/45"
        />
      </div>

      <AtmosphericBackground variant="alpine-clouds" tone="dark" />

      <Container className="relative z-10">
        <Link
          href="/trips"
          className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-stone uppercase transition-colors hover:text-gold"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          Back to All Trips
        </Link>

        <ScrollReveal direction="up" distance={12} className="mt-8">
          <div className="flex flex-wrap items-center gap-3">
            <DemoBadge label="Demo Itinerary Template" tone="dark" />
            <span className="border border-stone/25 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-ivory/90 uppercase">
              {trip.categoryLabel}
            </span>
          </div>
        </ScrollReveal>

        <AnimatedText
          as="h1"
          text={trip.title}
          immediate
          delay={0.08}
          className="mt-5 max-w-4xl font-display text-4xl font-medium leading-[1.06] tracking-tight text-ivory sm:text-6xl"
        />

        <ScrollReveal direction="up" delay={0.14} distance={14}>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
            {trip.shortDescription}
          </p>
        </ScrollReveal>

        <dl className="mt-10 grid grid-cols-1 gap-6 border-t border-stone/20 pt-8 sm:grid-cols-3">
          <ScrollReveal delay={0.18} distance={12}>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-gold" aria-hidden="true" />
              <div>
                <dt className="font-mono text-[10px] tracking-[0.2em] text-stone uppercase">
                  Destination
                </dt>
                <dd className="mt-1 text-sm text-ivory">{trip.destination}</dd>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.24} distance={12}>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 text-gold" aria-hidden="true" />
              <div>
                <dt className="font-mono text-[10px] tracking-[0.2em] text-stone uppercase">
                  Duration
                </dt>
                <dd className="mt-1 text-sm text-ivory">{trip.duration}</dd>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.3} distance={12}>
            <div className="flex items-start gap-3">
              <Compass
                className="mt-0.5 h-4 w-4 text-gold"
                aria-hidden="true"
              />
              <div className="w-full max-w-[200px]">
                <dt className="font-mono text-[10px] tracking-[0.2em] text-stone uppercase">
                  Difficulty (Sample)
                </dt>
                <dd className="mt-1 text-sm text-ivory">{trip.difficulty}</dd>
                <div className="mt-2 h-1 w-full overflow-hidden bg-stone/20">
                  <motion.div
                    initial={prefersReduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: levelPercent / 100 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.35,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="h-full w-full origin-left bg-gold"
                  />
                </div>
              </div>
            </div>
          </ScrollReveal>
        </dl>
      </Container>
    </section>
  );
}
