import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import type { GalleryItem } from "@/types/trip";

interface MomentsGallerySectionProps {
  items: GalleryItem[];
}

export function MomentsGallerySection({ items }: MomentsGallerySectionProps) {
  const previewItems = items.slice(0, 5);

  return (
    <section
      aria-labelledby="gallery-heading"
      className="border-t editorial-rule bg-forest/20 py-[clamp(4rem,7vw,8rem)] text-ivory"
    >
      <Container>
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
                05 — Moments &amp; Landscapes
              </p>
              <AnimatedText
                as="h2"
                text="Atmosphere Before Crowds."
                className="mt-3 font-display text-[clamp(2rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-tight text-ivory"
              />
            </div>
            <ButtonLink href="/gallery" variant="outline-light">
              Open Full Gallery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <p className="mt-4 font-mono text-[11px] tracking-wider text-stone uppercase">
            Note: Representative mood &amp; terrain visuals shown below; genuine
            Karwaan field photography will be added by the owner.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12 md:auto-rows-[220px] lg:auto-rows-[250px]">
          {previewItems.map((item, idx) => {
            const layoutClasses = [
              "md:col-span-7 md:row-span-2 min-h-[260px] md:min-h-0",
              "md:col-span-5 md:row-span-2 min-h-[280px] md:min-h-0",
              "md:col-span-4 md:row-span-1 min-h-[240px] md:min-h-0",
              "md:col-span-4 md:row-span-1 min-h-[240px] md:min-h-0",
              "md:col-span-4 md:row-span-1 min-h-[240px] md:min-h-0",
            ][idx];

            return (
              <ScrollReveal
                key={item.id}
                direction="scale"
                delay={idx * 0.06}
                className={layoutClasses}
              >
                <Link
                  href="/gallery"
                  className="group relative flex h-full w-full flex-col justify-end overflow-hidden border border-stone/25 bg-charcoal/65 p-5 transition-colors duration-300 hover:border-gold/55"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-[50%_40%] transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/95 via-charcoal/25 to-transparent opacity-85 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="relative z-10 text-ivory transition-transform duration-300 group-hover:-translate-y-1">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-gold uppercase">
                      {item.environment}
                    </p>
                    <p className="mt-1 font-display text-xl">{item.title}</p>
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
