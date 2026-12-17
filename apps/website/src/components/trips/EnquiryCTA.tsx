import { ArrowRight, Calendar, IndianRupee } from "lucide-react";
import { AtmosphericParticles } from "@/components/atmosphere/AtmosphericParticles";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import type { Trip } from "@/types/trip";

interface EnquiryCTAProps {
  trip: Trip;
}

export function EnquiryCTA({ trip }: EnquiryCTAProps) {
  return (
    <ScrollReveal direction="up" delay={0.1} className="lg:sticky lg:top-28">
      <aside className="relative overflow-hidden border border-forest/20 bg-forest p-7 text-ivory">
        <AtmosphericParticles count={6} tone="dark" />

        <div className="relative z-10">
          <p className="font-mono text-[10px] tracking-[0.22em] text-gold uppercase">
            {trip.demoStatusNote}
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-ivory">
            Interested in This Route?
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Share your preferred month or group size. Once batches and pricing
            are approved by Karwaan Escapes, enquiries will connect directly to
            the team.
          </p>

          <div className="mt-6 space-y-3.5 border-y border-stone/15 py-5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-stone">
                <IndianRupee
                  className="h-3.5 w-3.5 text-gold"
                  aria-hidden="true"
                />
                Pricing
              </span>
              <span className="font-mono text-ivory">{trip.priceStatus}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 text-stone">
                <Calendar
                  className="h-3.5 w-3.5 text-gold"
                  aria-hidden="true"
                />
                Next Batch
              </span>
              <span className="font-mono text-ivory">{trip.dateStatus}</span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <ButtonLink
              href={`/enquiry?trip=${encodeURIComponent(trip.title)}`}
              variant="gold"
              className="w-full"
            >
              Request Trip Details
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink
              href="/trips"
              variant="outline-light"
              className="w-full"
            >
              Compare Other Routes
            </ButtonLink>
          </div>
        </div>
      </aside>
    </ScrollReveal>
  );
}
