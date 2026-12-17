import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AtmosphericParticles } from "@/components/atmosphere/AtmosphericParticles";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Container } from "@/components/ui/Container";
import type { ExperienceCategory } from "@/types/trip";

interface ExperiencesSectionProps {
  categories: ExperienceCategory[];
}

export function ExperiencesSection({ categories }: ExperiencesSectionProps) {
  return (
    <section
      aria-labelledby="experiences-heading"
      className="relative overflow-hidden bg-ivory py-24 text-forest md:py-32"
    >
      <AtmosphericParticles count={8} tone="light" />

      <Container className="relative z-10">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 border-b editorial-rule-dark pb-10 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold-muted uppercase">
                01 — Explore Experiences
              </p>
              <AnimatedText
                as="h2"
                text="Journeys Shaped by Terrain, Pace, and Company."
                className="mt-3 font-display text-4xl font-medium leading-[1.08] tracking-tight text-forest sm:text-5xl"
              />
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-forest/75">
              Four distinct ways to travel outdoors—each built around scenic
              routes, small-group comfort, and unhurried presence.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {categories.map((cat, idx) => {
            const isWide = idx === 0 || idx === 3;
            return (
              <ScrollReveal
                key={cat.slug}
                delay={idx * 0.08}
                direction="up"
                className={isWide ? "lg:col-span-7" : "lg:col-span-5"}
              >
                <Link
                  href={`/trips?category=${cat.slug}`}
                  className="group relative block aspect-[16/11] w-full overflow-hidden bg-charcoal lg:aspect-auto lg:h-[380px] xl:h-[430px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
                >
                  <Image
                    src={cat.image}
                    alt={cat.imageAlt}
                    fill
                    sizes={
                      isWide
                        ? "(max-width: 1024px) 100vw, 58vw"
                        : "(max-width: 1024px) 100vw, 42vw"
                    }
                    className="object-cover object-[50%_40%] transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-charcoal/15 transition-opacity duration-300 group-hover:opacity-95"
                  />

                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-6">
                    <span className="border border-ivory/25 bg-charcoal/55 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-ivory/90 uppercase backdrop-blur-xs">
                      {cat.terrainTag}
                    </span>
                    <span className="inline-flex h-10 w-10 items-center justify-center border border-ivory/30 bg-charcoal/40 text-ivory transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-charcoal">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    <p className="font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
                      {cat.subtitle}
                    </p>
                    <h3 className="mt-2 font-display text-3xl font-medium text-ivory sm:text-4xl">
                      {cat.title}
                    </h3>
                    <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ivory/80">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
