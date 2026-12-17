import { AtmosphericBackground } from "@/components/atmosphere/AtmosphericBackground";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

export function DestinationStorySection() {
  return (
    <section
      aria-labelledby="storytelling-heading"
      className="relative overflow-hidden bg-forest py-24 text-ivory md:py-32"
    >
      <AtmosphericBackground variant="alpine-clouds" tone="dark" />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <ScrollReveal>
              <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
                03 — Destination Storytelling
              </p>
              <AnimatedText
                as="h2"
                text="From the heights of the Sahyadris to the calm of the coastline."
                className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-ivory sm:text-5xl"
              />
              <p className="mt-6 text-base leading-relaxed text-ivory/80">
                Every landscape carries its own tempo. High above the Western
                Ghats, mist drifts across volcanic ridgelines at first light;
                farther west, red laterite cliffs drop quietly toward the
                Konkan sea.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-stone">
                Karwaan Escapes is designed around journeys that honour that
                contrast—balancing ridge ascents, quiet forest camps, and slow
                coastal pauses so you return grounded rather than exhausted.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-6 border-t border-stone/20 pt-6">
                <ScrollReveal delay={0.08} direction="up" distance={14}>
                  <p className="font-display text-2xl text-gold">Ridgelines</p>
                  <p className="mt-1 text-xs leading-relaxed text-stone">
                    Basalt plateaus, misty monsoon passes, and dawn viewpoints.
                  </p>
                </ScrollReveal>
                <ScrollReveal delay={0.14} direction="up" distance={14}>
                  <p className="font-display text-2xl text-gold">Coastlines</p>
                  <p className="mt-1 text-xs leading-relaxed text-stone">
                    Quiet Konkan coves, cliff paths, and unhurried tides.
                  </p>
                </ScrollReveal>
              </div>

              <div className="mt-9">
                <ButtonLink href="/trips" variant="outline-light">
                  Browse Sample Routes
                </ButtonLink>
              </div>
            </ScrollReveal>
          </div>

          <div className="space-y-8 lg:col-span-7">
            <ScrollReveal delay={0.08} direction="scale">
              <figure className="group">
                <ParallaxImage
                  src="/images/demo/forest-trail.jpg"
                  alt="Demo editorial visual: moss-covered stone trail through a misty emerald forest"
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  offset={38}
                  hoverZoom
                  className="aspect-[4/5] w-full bg-charcoal"
                />
                <figcaption className="mt-3 font-mono text-[11px] tracking-wider text-stone/80 uppercase">
                  Representative demo visual — Monsoon canopy approaches in the
                  Western Ghats
                </figcaption>
              </figure>
            </ScrollReveal>

            <ScrollReveal delay={0.14} direction="scale">
              <figure className="group lg:ml-12 xl:ml-16">
                <ParallaxImage
                  src="/images/demo/konkan-coast.jpg"
                  alt="Demo editorial visual: secluded Konkan coastal cove surrounded by green headlands at golden hour"
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  offset={32}
                  hoverZoom
                  imageClassName="object-[50%_42%]"
                  className="aspect-[16/10] w-full bg-charcoal"
                />
                <figcaption className="mt-3 font-mono text-[11px] tracking-wider text-stone/80 uppercase">
                  Representative demo visual — Golden hour along Konkan headlands
                </figcaption>
              </figure>
            </ScrollReveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
