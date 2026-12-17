import { ArrowRight, Info } from "lucide-react";
import { MistLayer } from "@/components/atmosphere/MistLayer";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { TripGrid } from "@/components/trips/TripGrid";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import type { Trip } from "@/types/trip";

interface UpcomingTripsSectionProps {
  trips: Trip[];
}

export function UpcomingTripsSection({ trips }: UpcomingTripsSectionProps) {
  return (
    <section
      aria-labelledby="upcoming-trips-heading"
      className="relative overflow-hidden border-t editorial-rule bg-forest/20 py-[clamp(4rem,7vw,8rem)] text-ivory"
    >
      <MistLayer tone="dark" />

      <Container className="relative z-10">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
                02 — Upcoming Adventures (Demo Preview)
              </p>
              <AnimatedText
                as="h2"
                text="Sample Routes & Itinerary Previews."
                className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-tight text-ivory"
              />
            </div>
            <ButtonLink href="/trips" variant="outline-light">
              View All Trips
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-8 flex items-start gap-3 border border-stone/25 bg-charcoal/70 px-4 py-3.5 text-xs leading-relaxed text-stone backdrop-blur-sm">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-gold"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold text-ivory">
                Demo Content Notice:
              </strong>{" "}
              The routes below are structural placeholders created to preview
              the Karwaan Escapes trip experience. Confirmed dates, pricing,
              inclusions, and live batch seats will only appear once approved by
              the owner.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10">
          <TripGrid trips={trips} tone="dark" />
        </div>
      </Container>
    </section>
  );
}
