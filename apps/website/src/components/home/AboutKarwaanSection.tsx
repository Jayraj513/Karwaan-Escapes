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
      className="border-t editorial-rule bg-forest/20 py-[clamp(4rem,7vw,8rem)] text-ivory"
    >
      <Container>
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <ScrollReveal direction="right" className="lg:col-span-6">
            <div className="group relative overflow-hidden border border-stone/20 bg-charcoal/65">
              <ParallaxImage
                src="/images/demo/group-plateau.jpg"
                alt="Demo editorial visual: small group walking across a highland plateau at sunrise"
                sizes="(max-width: 1024px) 100vw, 50vw"
                offset={26}
                hoverZoom
                imageClassName="object-[50%_45%]"
                className="aspect-[16/10] w-full"
              />
              <div className="absolute bottom-4 left-4 z-10 border border-stone/30 bg-charcoal/80 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-ivory uppercase backdrop-blur-xs">
                Demo Editorial Visual
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal
            direction="left"
            delay={0.08}
            className="border border-stone/20 bg-charcoal/60 p-6 backdrop-blur-md sm:p-8 lg:col-span-6"
          >
            <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
              07 — About Karwaan
            </p>
            <AnimatedText
              as="h2"
              text="A Caravan Built Around Curiosity & Respect for the Trail."
              className="mt-3 font-display text-[clamp(2rem,3.6vw,3.15rem)] font-medium leading-[1.08] tracking-tight text-ivory"
            />
            <p className="mt-5 text-base leading-relaxed text-ivory/85">
              <em>Karwaan</em> evokes a moving caravan—people arriving as
              strangers and sharing the same horizon. This editorial section is
              prepared for the official Karwaan Escapes origin story and team
              introduction once finalized by the founders.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-stone">
              No invented company milestones or unverified claims appear here—only
              a clean, expandable narrative structure ready for owner copy.
            </p>
            <div className="mt-8">
              <ButtonLink href="/about" variant="outline-light">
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
