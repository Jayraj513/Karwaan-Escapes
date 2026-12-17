import { Info } from "lucide-react";
import { AnimatedGallery } from "@/components/gallery/AnimatedGallery";
import { PageHero } from "@/components/layout/PageHero";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { getGalleryItems } from "@/lib/api-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Gallery & Landscapes",
  description:
    "Visual gallery showcasing mountain ridgelines, forest trails, wilderness camps, and Konkan coastal atmospheres.",
  path: "/gallery",
});

export default async function GalleryPage() {
  const items = await getGalleryItems();

  return (
    <>
      <PageHero
        eyebrow="Visual Archive"
        title="Landscapes That Set the Pace."
        description="Representative terrain and atmosphere studies—filter by environment or click any frame to inspect in full lightbox mode."
        image="/images/demo/konkan-coast.jpg"
        imageAlt="Demo image of a secluded Konkan coastline cove"
        atmosphere="coastal-dusk"
      />

      <section className="bg-charcoal/30 py-[clamp(3rem,6vw,5.5rem)] text-ivory">
        <Container>
          <ScrollReveal>
            <div className="mb-10 flex items-start gap-3 border border-stone/20 bg-forest/45 p-4 text-xs leading-relaxed text-stone">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-gold"
                aria-hidden="true"
              />
              <p>
                <strong className="font-semibold text-ivory">
                  Imagery Notice:
                </strong>{" "}
                All photographs below are clearly marked demonstration mood
                visuals representing Sahyadri trails, forests, camps, and Konkan
                coves—not actual past Karwaan Escapes departures or customers.
              </p>
            </div>
          </ScrollReveal>

          <AnimatedGallery items={items} />

          <ScrollReveal delay={0.1}>
            <div className="mt-16 text-center">
              <ButtonLink href="/trips" variant="gold">
                Explore Sample Trips
              </ButtonLink>
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </>
  );
}
