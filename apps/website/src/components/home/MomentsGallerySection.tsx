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
      className="bg-ivory py-24 text-forest md:py-32"
    >
      <Container>
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold-muted uppercase">
                05 — Moments &amp; Landscapes
              </p>
              <AnimatedText
                as="h2"
                text="Atmosphere Before Crowds."
                className="mt-3 font-display text-4xl font-medium leading-[1.08] tracking-tight text-forest sm:text-5xl"
              />
            </div>
            <ButtonLink href="/gallery" variant="outline-dark">
              Open Full Gallery
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <p className="mt-4 font-mono text-[11px] tracking-wider text-stone-dark uppercase">
            Note: Representative mood &amp; terrain visuals shown below; genuine
            Karwaan field photography will be added by the owner.
          </p>
        </ScrollReveal>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-12 md:auto-rows-[220px] lg:auto-rows-[250px]">
          {previewItems.map((item, idx) => {
            const layoutClasses = [
              "md:col-span-7 md:row-span-2 aspect-[16/10] md:aspect-auto",
              "md:col-span-5 md:row-span-2 aspect-[4/5] md:aspect-auto",
              "md:col-span-4 md:row-span-1 aspect-[16/10] md:aspect-auto",
              "md:col-span-4 md:row-span-1 aspect-[16/10] md:aspect-auto",
              "md:col-span-4 md:row-span-1 aspect-[16/10] md:aspect-auto",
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
                  className="group relative block h-full w-full overflow-hidden bg-charcoal"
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
                    className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-ivory transition-transform duration-300 group-hover:-translate-y-1">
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
