"use client";

import { ArrowRight, CloudRain, Compass, Sparkles, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  useAtmosphere,
  type WeatherOverride,
} from "@/components/three/AtmosphereContext";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

export function HeroSection() {
  const prefersReduced = useReducedMotion();
  const { weatherOverride, setWeatherOverride, activeLabel } = useAtmosphere();

  return (
    <section
      aria-label="Karwaan Escapes Introduction"
      className="relative flex min-h-[min(100svh,880px)] w-full items-end overflow-hidden bg-transparent pb-8 pt-24 sm:pb-14 sm:pt-28 lg:pb-16 lg:pt-32"
    >
      {/* Soft localized bottom-left scrim only, leaving the 3D Sahyadri sky & ridges clear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-3/4 bg-gradient-to-t from-charcoal/80 via-charcoal/30 to-transparent"
      />

      <Container className="relative z-20">
        <div className="max-w-2xl lg:max-w-4xl">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 inline-flex items-center gap-2 border border-stone/30 bg-charcoal/65 px-3 py-1.5 backdrop-blur-sm sm:mb-5 sm:px-3.5"
          >
            <Compass className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-ivory/95 uppercase sm:text-[11px] sm:tracking-[0.22em]">
              Sahyadri Treks • Wilderness • Konkan Coast
            </span>
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.75,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="font-display text-[clamp(2.25rem,5vw,4.9rem)] font-medium leading-[1.03] tracking-tight text-ivory"
          >
            {siteConfig.tagline}
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-3.5 max-w-xl text-sm leading-relaxed text-ivory/90 sm:mt-5 sm:text-base lg:text-lg"
          >
            {siteConfig.subTagline}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center"
          >
            <ButtonLink href="/trips" variant="gold" className="w-full sm:w-auto">
              Explore Experiences
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink
              href="/enquiry"
              variant="outline-light"
              className="w-full sm:w-auto"
            >
              Plan Your Escape
            </ButtonLink>
          </motion.div>
        </div>

        <div className="mt-7 flex flex-col justify-between gap-3 border-t border-stone/20 pt-4 text-xs text-stone sm:mt-10 sm:flex-row sm:items-center">
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase sm:text-[11px]">
            Scroll to journey through dawn, forest &amp; monsoon
          </span>

          {!prefersReduced && (
            <div
              role="group"
              aria-label="Sahyadri 3D weather mode"
              className="flex flex-wrap items-center gap-1.5"
            >
              <span className="mr-1.5 hidden font-mono text-[10px] tracking-[0.16em] text-gold uppercase md:inline">
                {activeLabel}
              </span>
              {(
                [
                  { id: "scroll", label: "Scroll Weather", icon: Sparkles },
                  { id: "dawn", label: "Dawn", icon: Sun },
                  { id: "monsoon", label: "Monsoon", icon: CloudRain },
                ] as { id: WeatherOverride; label: string; icon: typeof Sun }[]
              ).map((option) => {
                const Icon = option.icon;
                const active = weatherOverride === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setWeatherOverride(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex min-h-[36px] sm:min-h-[38px] items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors",
                      active
                        ? "border-gold bg-gold text-charcoal"
                        : "border-stone/30 bg-charcoal/70 text-ivory/90 hover:border-gold/60 hover:text-gold"
                    )}
                  >
                    <Icon className="h-3 w-3" aria-hidden="true" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
