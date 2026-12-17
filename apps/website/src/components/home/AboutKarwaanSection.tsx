import { ArrowRight } from "lucide-react";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

export function AboutKarwaanSection() {
  return (
    <section
      aria-labelledby="about-home-heading"
      className="bg-ivory py-24 text-forest md:py-32"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal direction="right" className="lg:col-span-6">
            <div className="group relative overflow-hidden bg-charcoal">
              <ParallaxImage
                src="/images/demo/group-plateau.jpg"
                alt="Demo editorial visual: small group walking across a highland plateau at sunrise"
                sizes="(max-width: 1024px) 100vw, 50vw"
                offset={26}
                hoverZoom
                imageClassName="object-[50%_45%]"
                className="aspect-[16/10] w-full"
              />
              <div className="absolute bottom-4 left-4 z-10 border border-ivory/25 bg-charcoal/75 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-ivory uppercase backdrop-blur-xs">
                Demo Editorial Visual
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="left" delay={0.08} className="lg:col-span-6">
            <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold-muted uppercase">
              07 — About Karwaan
            </p>
            <AnimatedText
              as="h2"
              text="A Caravan Built Around Curiosity & Respect for the Trail."
              className="mt-3 font-display text-4xl font-medium leading-[1.08] tracking-tight text-forest sm:text-5xl"
            />
            <p className="mt-6 text-base leading-relaxed text-forest/80">
              <em>Karwaan</em> evokes a moving caravan—people arriving as
              strangers and sharing the same horizon. This editorial section is
              prepared for the official Karwaan Escapes origin story and team
              introduction once finalized by the founders.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-forest/70">
              No invented company milestones or unverified claims appear here—only
              a clean, expandable narrative structure ready for owner copy.
            </p>
            <div className="mt-8">
              <ButtonLink href="/about" variant="forest">
                Read Brand Overview
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </ScrollReveal>
        </div>
      </Container>
    </section>
  );
}
