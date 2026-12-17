import { CheckCircle2, Info } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { EnquiryCTA } from "@/components/trips/EnquiryCTA";
import { ItineraryTimeline } from "@/components/trips/ItineraryTimeline";
import { TripDetailsHero } from "@/components/trips/TripDetailsHero";
import { TripInformation } from "@/components/trips/TripInformation";
import { Container } from "@/components/ui/Container";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { getTripBySlug, getTrips } from "@/lib/api-client";
import { buildPageMetadata } from "@/lib/seo";

interface TripPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const trips = await getTrips();
  return trips.map((trip) => ({ slug: trip.slug }));
}

export async function generateMetadata({
  params,
}: TripPageProps): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);
  if (!trip) {
    return buildPageMetadata({
      title: "Trip Not Found",
      description: "The requested trip preview could not be found.",
      path: `/trips/${slug}`,
    });
  }

  return buildPageMetadata({
    title: `${trip.title} (Demo)`,
    description: trip.shortDescription,
    path: `/trips/${trip.slug}`,
    image: trip.heroImage,
  });
}

export default async function TripDetailsPage({ params }: TripPageProps) {
  const { slug } = await params;
  const trip = await getTripBySlug(slug);

  if (!trip) {
    notFound();
  }

  return (
    <>
      <TripDetailsHero trip={trip} />

      <section className="bg-ivory py-16 text-forest md:py-24">
        <Container>
          <div className="mb-12 flex items-start gap-3 border border-forest/15 bg-ivory-soft p-4 text-xs leading-relaxed text-forest/85">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold text-forest">
                {trip.demoStatusNote}:
              </strong>{" "}
              This page demonstrates the trip detail layout. Replace all
              sample route notes, inclusions, and gear lists with owner-approved
              trip specifications before opening public bookings.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-16 lg:col-span-8">
              <ScrollReveal>
                <p className="font-mono text-[11px] tracking-[0.22em] text-gold-muted uppercase">
                  Overview
                </p>
                <AnimatedText
                  as="h2"
                  text="About This Experience"
                  className="mt-2 font-display text-3xl font-medium text-forest sm:text-4xl"
                />
                <p className="mt-4 text-base leading-relaxed text-forest/80">
                  {trip.longDescription}
                </p>

                <div className="mt-8 border border-forest/15 bg-ivory-soft/60 p-6">
                  <h3 className="font-mono text-xs font-medium tracking-[0.2em] text-forest uppercase">
                    Route Highlights (Sample)
                  </h3>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {trip.highlights.map((highlight) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5 text-sm text-forest/80"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                          aria-hidden="true"
                        />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </ScrollReveal>

              {trip.galleryImages.length > 0 && (
                <ScrollReveal>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-gold-muted uppercase">
                    Visual Atmosphere
                  </p>
                  <AnimatedText
                    as="h2"
                    text="Terrain Preview (Demo Visuals)"
                    className="mt-2 font-display text-3xl font-medium text-forest sm:text-4xl"
                  />
                  <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {trip.galleryImages.map((img) => (
                      <figure key={img.src} className="group">
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-charcoal">
                          <Image
                            src={img.src}
                            alt={img.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, 40vw"
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        </div>
                        <figcaption className="mt-2.5 font-mono text-[11px] text-stone-dark uppercase">
                          {img.caption}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </ScrollReveal>
              )}

              <div>
                <p className="font-mono text-[11px] tracking-[0.22em] text-gold-muted uppercase">
                  Day-by-Day Structure
                </p>
                <h2 className="mt-2 font-display text-3xl font-medium text-forest sm:text-4xl">
                  Sample Itinerary Outline
                </h2>
                <div className="mt-8">
                  <ItineraryTimeline itinerary={trip.itinerary} />
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] tracking-[0.22em] text-gold-muted uppercase">
                  Logistics &amp; Preparation
                </p>
                <h2 className="mt-2 font-display text-3xl font-medium text-forest sm:text-4xl">
                  Trip Information
                </h2>
                <div className="mt-8">
                  <TripInformation trip={trip} />
                </div>
              </div>

              {trip.faqs.length > 0 && (
                <div>
                  <p className="font-mono text-[11px] tracking-[0.22em] text-gold-muted uppercase">
                    Questions
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-medium text-forest sm:text-4xl">
                    Route FAQs
                  </h2>
                  <div className="mt-6">
                    <FAQAccordion items={trip.faqs} tone="light" />
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4">
              <EnquiryCTA trip={trip} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
