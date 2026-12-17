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
          <div className="h-full border border-stone/18 bg-forest/40 p-6 transition-colors duration-300 hover:border-gold/40 sm:p-8">
            <h3 className="font-display text-2xl font-medium text-ivory">
              Inclusions (To Be Confirmed)
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-stone">
              {trip.inclusions.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="h-full border border-stone/18 bg-forest/40 p-6 transition-colors duration-300 hover:border-gold/40 sm:p-8">
            <h3 className="font-display text-2xl font-medium text-ivory">
              Exclusions (To Be Confirmed)
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-stone">
              {trip.exclusions.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Minus
                    className="mt-0.5 h-4 w-4 shrink-0 text-stone"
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
          <div className="h-full border border-stone/18 bg-forest/25 p-6 transition-colors duration-300 hover:border-gold/40 sm:p-8">
            <div className="flex items-center gap-2.5">
              <Backpack className="h-4 w-4 text-gold" aria-hidden="true" />
              <h3 className="font-display text-2xl font-medium text-ivory">
                Things to Carry (Sample Checklist)
              </h3>
            </div>
            <ul className="mt-5 space-y-2.5 text-sm text-stone">
              {trip.thingsToCarry.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.12}>
          <div className="h-full border border-stone/18 bg-forest/25 p-6 transition-colors duration-300 hover:border-gold/40 sm:p-8">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 text-gold" aria-hidden="true" />
              <h3 className="font-display text-2xl font-medium text-ivory">
                Important Notes
              </h3>
            </div>
            <ul className="mt-5 space-y-3 text-sm leading-relaxed text-stone">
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
