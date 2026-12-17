import { Info } from "lucide-react";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/PageHero";
import { TripFilters } from "@/components/trips/TripFilters";
import { Container } from "@/components/ui/Container";
import { getExperienceCategories, getTrips } from "@/lib/api-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Trips & Experiences (Demo)",
  description:
    "Explore Karwaan Escapes demo trip previews across Mountain Treks, Camping & Wilderness, Coastal Escapes, and Group Adventures.",
  path: "/trips",
});

export default async function TripsPage() {
  const [trips, categories] = await Promise.all([
    getTrips(),
    getExperienceCategories(),
  ]);

  return (
    <>
      <PageHero
        eyebrow="Trips & Experiences"
        title="Curated Trails & Sample Expeditions."
        description="Browse our four core travel styles. All itineraries shown below are structured demonstration entries awaiting final owner confirmation on dates and pricing."
        image="/images/demo/trek-ridge.jpg"
        imageAlt="Demo image of mountain ridge trekking"
        atmosphere="ridge-mist"
      />

      <section className="bg-charcoal/30 py-[clamp(3rem,6vw,5.5rem)] text-ivory">
        <Container>
          <div className="mb-10 flex items-start gap-3 border border-stone/20 bg-forest/45 p-4 text-xs leading-relaxed text-stone">
            <Info
              className="mt-0.5 h-4 w-4 shrink-0 text-gold"
              aria-hidden="true"
            />
            <p>
              <strong className="font-semibold text-ivory">
                Owner Review Stage:
              </strong>{" "}
              Every trip card below uses clearly marked demo placeholders. Real
              departure calendars, seat availability, and tariffs will be
              published once approved.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="py-12 text-sm text-stone">
                Loading trip categories…
              </div>
            }
          >
            <TripFilters trips={trips} categories={categories} />
          </Suspense>
        </Container>
      </section>
    </>
  );
}
