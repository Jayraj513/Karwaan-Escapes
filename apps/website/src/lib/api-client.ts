import { EXPERIENCE_CATEGORIES } from "@/data/experiences";
import { DEMO_FAQS } from "@/data/faqs";
import { DEMO_GALLERY_ITEMS } from "@/data/gallery";
import { DEMO_TRIPS } from "@/data/trips";
import type {
  EnquiryPayload,
  EnquiryResponse,
  ExperienceCategory,
  FAQItem,
  GalleryItem,
  Trip,
  TripCategory,
} from "@/types/trip";

/**
 * Data-access abstraction layer for Karwaan Escapes.
 * Currently backed by strongly-typed local demo modules.
 * Designed so a future Django REST Framework API can replace these
 * async functions without modifying UI components.
 */

export async function getTrips(category?: TripCategory | "all"): Promise<Trip[]> {
  if (!category || category === "all") {
    return DEMO_TRIPS;
  }
  return DEMO_TRIPS.filter((trip) => trip.category === category);
}

export async function getTripBySlug(slug: string): Promise<Trip | undefined> {
  return DEMO_TRIPS.find((trip) => trip.slug === slug);
}

export async function getFeaturedTrips(limit = 3): Promise<Trip[]> {
  return DEMO_TRIPS.slice(0, limit);
}

export async function getExperienceCategories(): Promise<ExperienceCategory[]> {
  return EXPERIENCE_CATEGORIES;
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  return DEMO_GALLERY_ITEMS;
}

export async function getFAQs(): Promise<FAQItem[]> {
  return DEMO_FAQS;
}

export async function submitEnquiry(
  payload: EnquiryPayload
): Promise<EnquiryResponse> {
  const response = await fetch("/api/enquiry", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as EnquiryResponse & { error?: string };

  if (!response.ok) {
    throw new Error(
      data.error || "Unable to submit your enquiry right now. Please try again."
    );
  }

  return data;
}
