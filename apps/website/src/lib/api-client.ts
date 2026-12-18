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
  TripDifficulty,
} from "@/types/trip";

/**
 * Data-access abstraction layer for Karwaan Escapes.
 * Uses local strongly-typed demo modules by default so existing Vercel
 * deployments stay untouched. When NEXT_PUBLIC_OPERATIONS_API_URL is
 * configured, it fetches published data from Django DRF with safe fallback.
 */

const OPERATIONS_API = process.env.NEXT_PUBLIC_OPERATIONS_API_URL?.replace(/\/$/, "");

interface BackendTripDTO {
  id: number;
  slug: string;
  title: string;
  category_slug: string;
  category_name: string;
  destination: string;
  region: string;
  duration_label: string;
  difficulty: string;
  price_per_person: string;
  short_description: string;
  long_description: string;
  cover_image_url: string;
  highlights: string[];
  itinerary: { day: string; title: string; summary: string }[];
  inclusions: string[];
  exclusions: string[];
  things_to_carry: string[];
  important_instructions: string[];
  faqs: { question: string; answer: string }[];
  images?: { resolved_url: string; alt_text: string; caption: string }[];
}

function mapCategorySlug(slug: string): TripCategory {
  if (slug === "camping-wilderness" || slug === "camping") return "camping-wilderness";
  if (slug === "coastal-escapes" || slug === "weekend-getaways") return "coastal-escapes";
  if (slug === "group-adventures" || slug === "adventure-experiences") return "group-adventures";
  return "mountain-treks";
}

function mapDifficulty(val: string): TripDifficulty {
  if (val === "EASY") return "Easy";
  if (val === "MODERATE") return "Moderate";
  if (val === "CHALLENGING") return "Challenging";
  return "To Be Confirmed";
}

function mapBackendTrip(t: BackendTripDTO): Trip {
  const hero = t.cover_image_url || "/images/sahyadri-ridge.jpg";
  return {
    id: String(t.id),
    slug: t.slug,
    title: t.title,
    category: mapCategorySlug(t.category_slug),
    categoryLabel: t.category_name,
    destination: t.destination,
    region: t.region,
    duration: t.duration_label,
    difficulty: mapDifficulty(t.difficulty),
    shortDescription: t.short_description,
    longDescription: t.long_description || t.short_description,
    heroImage: hero,
    heroImageAlt: `${t.title} — ${t.destination}`,
    galleryImages: (t.images || []).map((img) => ({
      src: img.resolved_url || hero,
      alt: img.alt_text || t.title,
      caption: img.caption || t.title,
    })),
    highlights: t.highlights || [],
    itinerary: t.itinerary || [],
    inclusions: t.inclusions || [],
    exclusions: t.exclusions || [],
    thingsToCarry: t.things_to_carry || [],
    importantNotes: t.important_instructions || [],
    faqs: t.faqs || [],
    isDemo: true,
    demoStatusNote: "Published via Karwaan Operations",
    priceStatus: `INR ${Number(t.price_per_person || 0).toLocaleString("en-IN")} per person`,
    dateStatus: "Contact team or check upcoming departures on enquiry",
  };
}

export async function getTrips(category?: TripCategory | "all"): Promise<Trip[]> {
  if (OPERATIONS_API) {
    try {
      const res = await fetch(`${OPERATIONS_API}/public/trips/`, {
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const payload = (await res.json()) as { results?: BackendTripDTO[] };
        const mapped = (payload.results || []).map(mapBackendTrip);
        if (mapped.length > 0) {
          if (!category || category === "all") return mapped;
          return mapped.filter((t) => t.category === category);
        }
      }
    } catch {
      // Safe fallback to demo trips when backend is offline
    }
  }

  if (!category || category === "all") {
    return DEMO_TRIPS;
  }
  return DEMO_TRIPS.filter((trip) => trip.category === category);
}

export async function getTripBySlug(slug: string): Promise<Trip | undefined> {
  if (OPERATIONS_API) {
    try {
      const res = await fetch(`${OPERATIONS_API}/public/trips/${slug}/`, {
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const dto = (await res.json()) as BackendTripDTO;
        return mapBackendTrip(dto);
      }
    } catch {
      // Safe fallback to local demo data
    }
  }
  return DEMO_TRIPS.find((trip) => trip.slug === slug);
}

export async function getFeaturedTrips(limit = 3): Promise<Trip[]> {
  const trips = await getTrips();
  return trips.slice(0, limit);
}

export async function getExperienceCategories(): Promise<ExperienceCategory[]> {
  return EXPERIENCE_CATEGORIES;
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  if (OPERATIONS_API) {
    try {
      const res = await fetch(`${OPERATIONS_API}/public/gallery/`, {
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const payload = (await res.json()) as {
          results?: {
            id: number;
            title: string;
            environment: string;
            resolved_url: string;
            alt_text: string;
            aspect: string;
          }[];
        };
        const items = (payload.results || []).map((g) => ({
          id: String(g.id),
          src: g.resolved_url || "/images/sahyadri-ridge.jpg",
          alt: g.alt_text || g.title,
          title: g.title,
          environment: g.environment,
          aspect:
            g.aspect === "tall"
              ? ("portrait" as const)
              : g.aspect === "wide"
                ? ("wide" as const)
                : ("landscape" as const),
          isDemoStock: true as const,
        }));
        if (items.length > 0) return items;
      }
    } catch {
      // Fallback
    }
  }
  return DEMO_GALLERY_ITEMS;
}

export async function getFAQs(): Promise<FAQItem[]> {
  if (OPERATIONS_API) {
    try {
      const res = await fetch(`${OPERATIONS_API}/public/faqs/`, {
        next: { revalidate: 60 },
      });
      if (res.ok) {
        const payload = (await res.json()) as {
          results?: { id: number; category: string; question: string; answer: string }[];
        };
        const items = (payload.results || []).map((f) => ({
          id: String(f.id),
          category: f.category,
          question: f.question,
          answer: f.answer,
          isDemo: true as const,
        }));
        if (items.length > 0) return items;
      }
    } catch {
      // Fallback
    }
  }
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
