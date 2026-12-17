import { AboutKarwaanSection } from "@/components/home/AboutKarwaanSection";
import { BookingCTASection } from "@/components/home/BookingCTASection";
import { DestinationStorySection } from "@/components/home/DestinationStorySection";
import { ExperiencesSection } from "@/components/home/ExperiencesSection";
import { MomentsGallerySection } from "@/components/home/MomentsGallerySection";
import { TravellerStoriesSection } from "@/components/home/TravellerStoriesSection";
import { UpcomingTripsSection } from "@/components/home/UpcomingTripsSection";
import { WhyKarwaanSection } from "@/components/home/WhyKarwaanSection";
import { HeroSection } from "@/components/three/HeroSection";
import {
  getExperienceCategories,
  getFeaturedTrips,
  getGalleryItems,
} from "@/lib/api-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Walk Beyond the Familiar",
  description:
    "Karwaan Escapes — Curated mountain treks, wilderness camping, Konkan coastal escapes, and small-group adventures.",
  path: "/",
});

export default async function HomePage() {
  const [categories, featuredTrips, galleryItems] = await Promise.all([
    getExperienceCategories(),
    getFeaturedTrips(3),
    getGalleryItems(),
  ]);

  return (
    <>
      <HeroSection />
      <ExperiencesSection categories={categories} />
      <UpcomingTripsSection trips={featuredTrips} />
      <DestinationStorySection />
      <WhyKarwaanSection />
      <MomentsGallerySection items={galleryItems} />
      <TravellerStoriesSection />
      <AboutKarwaanSection />
      <BookingCTASection />
    </>
  );
}
