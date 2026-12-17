import {
  AtmosphericBackground,
  type AtmosphereVariant,
} from "@/components/atmosphere/AtmosphericBackground";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Container } from "@/components/ui/Container";
import { DemoBadge } from "@/components/ui/DemoBadge";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  showDemoBadge?: boolean;
  atmosphere?: AtmosphereVariant;
}

export function PageHero({
  eyebrow,
  title,
  description,
  showDemoBadge = true,
  atmosphere = "ridge-mist",
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-stone/20 bg-charcoal/30 pb-[clamp(2.5rem,5vw,4.5rem)] pt-[clamp(6.5rem,11vw,9.5rem)] text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-charcoal/35 via-charcoal/45 to-charcoal/65"
      />

      <AtmosphericBackground variant={atmosphere} tone="dark" />

      <Container className="relative z-10">
        <ScrollReveal direction="up" distance={14}>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
              {eyebrow}
            </span>
            {showDemoBadge && <DemoBadge label="Demo Preview" tone="dark" />}
          </div>
        </ScrollReveal>

        <AnimatedText
          as="h1"
          text={title}
          immediate
          delay={0.08}
          className="mt-4 max-w-4xl font-display text-[clamp(2.15rem,4.5vw,3.75rem)] font-medium leading-[1.06] tracking-tight text-ivory"
        />

        <ScrollReveal direction="up" delay={0.16} distance={14}>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/85 sm:text-lg">
            {description}
          </p>
        </ScrollReveal>
      </Container>
    </section>
  );
}
