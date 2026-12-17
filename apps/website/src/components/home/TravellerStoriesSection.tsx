import { Quote } from "lucide-react";
import { AtmosphericBackground } from "@/components/atmosphere/AtmosphericBackground";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Container } from "@/components/ui/Container";

export function TravellerStoriesSection() {
  return (
    <section
      aria-labelledby="stories-heading"
      className="relative overflow-hidden border-y editorial-rule bg-charcoal/30 py-[clamp(3.5rem,6vw,6rem)] text-ivory"
    >
      <AtmosphericBackground variant="canopy-calm" tone="dark" />

      <Container className="relative z-10">
        <ScrollReveal direction="scale">
          <div className="mx-auto max-w-3xl border border-stone/20 bg-charcoal/65 p-8 text-center backdrop-blur-md sm:p-10">
            <div className="mx-auto inline-flex h-11 w-11 items-center justify-center border border-gold/40 bg-forest/60 text-gold">
              <Quote className="h-4 w-4" aria-hidden="true" />
            </div>
            <p className="mt-6 font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
              06 — Traveller Stories
            </p>
            <AnimatedText
              as="h2"
              text="Verified Traveller Stories Coming Soon."
              className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium tracking-tight text-ivory"
            />
            <p className="mt-4 text-sm leading-relaxed text-stone">
              Karwaan Escapes publishes only genuine, owner-approved participant
              reflections. Rather than displaying placeholder quotes, this space
              is reserved for real stories from upcoming departures.
            </p>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
