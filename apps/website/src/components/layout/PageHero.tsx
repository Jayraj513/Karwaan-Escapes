import {
  AtmosphericBackground,
  type AtmosphereVariant,
} from "@/components/atmosphere/AtmosphericBackground";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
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
  image = "/images/demo/hero-sahyadri.jpg",
  imageAlt = "Demo mountain landscape visual",
  showDemoBadge = true,
  atmosphere = "ridge-mist",
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-stone/15 bg-charcoal pb-14 pt-28 text-ivory sm:pb-18 sm:pt-36 md:pb-24 md:pt-40">
      <div className="pointer-events-none absolute inset-0">
        <ParallaxImage
          src={image}
          alt={imageAlt}
          priority
          offset={22}
          sizes="100vw"
          imageClassName="object-[50%_40%] opacity-35"
          className="h-full w-full"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/75 to-forest/70"
        />
      </div>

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
          className="mt-4 max-w-4xl font-display text-4xl font-medium leading-[1.06] tracking-tight text-ivory sm:text-6xl"
        />

        <ScrollReveal direction="up" delay={0.16} distance={14}>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/80 sm:text-lg">
            {description}
          </p>
        </ScrollReveal>
      </Container>
    </section>
  );
}
