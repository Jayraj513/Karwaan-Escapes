"use client";

import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Container } from "@/components/ui/Container";
import type { ExperienceCategory } from "@/types/trip";

interface ExperiencesSectionProps {
  categories: ExperienceCategory[];
}

export function ExperiencesSection({ categories }: ExperiencesSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-labelledby="experiences-heading"
      className="relative overflow-hidden border-t editorial-rule bg-charcoal/25 py-[clamp(4rem,7vw,8rem)] text-ivory"
    >
      <Container className="relative z-10">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 border-b editorial-rule pb-8 md:flex-row md:items-end md:pb-10">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
                01 — Explore Experiences
              </p>
              <AnimatedText
                as="h2"
                text="Journeys Shaped by Terrain, Pace, and Company."
                className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-tight text-ivory"
              />
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-stone">
              Four distinct ways to travel outdoors—each built around scenic
              routes, small-group comfort, and unhurried presence.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-12 lg:grid-cols-12">
          {categories.map((cat, idx) => {
            const isWide = idx === 0 || idx === 3;
            return (
              <ScrollReveal
                key={cat.slug}
                delay={idx * 0.08}
                direction="up"
                className={isWide ? "lg:col-span-7" : "lg:col-span-5"}
              >
                <motion.div
                  whileHover={
                    prefersReduced
                      ? undefined
                      : { y: -5, scale: 1.008 }
                  }
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <Link
                    href={`/trips?category=${cat.slug}`}
                    className="group relative flex min-h-[290px] w-full flex-col justify-between overflow-hidden border border-stone/25 bg-charcoal/65 p-5 transition-colors duration-300 hover:border-gold/60 sm:min-h-[340px] sm:p-7 lg:min-h-[390px] xl:min-h-[430px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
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
                      className="absolute inset-0 bg-gradient-to-t from-charcoal/95 via-charcoal/50 to-charcoal/25 transition-opacity duration-300 group-hover:opacity-95"
                    />

                    {/* Top metadata row in normal flex flow (prevents overlap on 360px/390px) */}
                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span className="border border-stone/35 bg-charcoal/75 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-ivory/95 uppercase backdrop-blur-xs">
                        {cat.terrainTag}
                      </span>
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-stone/35 bg-charcoal/65 text-ivory transition-all duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-charcoal">
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Bottom copy in normal flex flow so cards grow naturally to fit text */}
                    <div className="relative z-10 mt-16 sm:mt-24">
                      <p className="font-mono text-[11px] tracking-[0.2em] text-gold uppercase">
                        {cat.subtitle}
                      </p>
                      <h3 className="mt-1.5 font-display text-2xl font-medium text-ivory sm:text-3xl lg:text-4xl">
                        {cat.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 max-w-lg text-sm leading-relaxed text-ivory/85 sm:line-clamp-none">
                        {cat.description}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              </ScrollReveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
