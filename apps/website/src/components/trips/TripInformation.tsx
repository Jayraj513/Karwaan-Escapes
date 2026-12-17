import { AlertCircle, Backpack, Check, Minus } from "lucide-react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import type { Trip } from "@/types/trip";

interface TripInformationProps {
  trip: Trip;
}

export function TripInformation({ trip }: TripInformationProps) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <ScrollReveal delay={0.04}>
          <div className="h-full border border-forest/15 bg-ivory-soft/70 p-6 transition-colors duration-300 hover:border-forest/30 sm:p-8">
            <h3 className="font-display text-2xl font-medium text-forest">
              Inclusions (To Be Confirmed)
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-forest/80">
              {trip.inclusions.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="h-full border border-forest/15 bg-ivory-soft/70 p-6 transition-colors duration-300 hover:border-forest/30 sm:p-8">
            <h3 className="font-display text-2xl font-medium text-forest">
              Exclusions (To Be Confirmed)
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-forest/80">
              {trip.exclusions.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Minus
                    className="mt-0.5 h-4 w-4 shrink-0 text-stone-dark"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <ScrollReveal delay={0.06}>
          <div className="h-full border border-forest/15 bg-ivory p-6 transition-colors duration-300 hover:border-forest/30 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Backpack
                className="h-4 w-4 text-gold-muted"
                aria-hidden="true"
              />
              <h3 className="font-display text-2xl font-medium text-forest">
                Things to Carry (Sample Checklist)
              </h3>
            </div>
            <ul className="mt-5 space-y-2.5 text-sm text-forest/80">
              {trip.thingsToCarry.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-muted" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.12}>
          <div className="h-full border border-forest/15 bg-ivory p-6 transition-colors duration-300 hover:border-forest/30 sm:p-8">
            <div className="flex items-center gap-2.5">
              <AlertCircle
                className="h-4 w-4 text-gold-muted"
                aria-hidden="true"
              />
              <h3 className="font-display text-2xl font-medium text-forest">
                Important Notes
              </h3>
            </div>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-forest/80">
              {trip.importantNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
