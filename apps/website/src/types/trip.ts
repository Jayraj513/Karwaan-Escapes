export type TripCategory =
  | "mountain-treks"
  | "camping-wilderness"
  | "coastal-escapes"
  | "group-adventures";

export type TripDifficulty =
  | "Easy"
  | "Moderate"
  | "Challenging"
  | "To Be Confirmed";

export interface TripItineraryDay {
  day: string;
  title: string;
  summary: string;
}

export interface TripFAQ {
  question: string;
  answer: string;
}

export interface Trip {
  id: string;
  slug: string;
  title: string;
  category: TripCategory;
  categoryLabel: string;
  destination: string;
  region: string;
  duration: string;
  difficulty: TripDifficulty;
  shortDescription: string;
  longDescription: string;
  heroImage: string;
  heroImageAlt: string;
  galleryImages: {
    src: string;
    alt: string;
    caption: string;
  }[];
  highlights: string[];
  itinerary: TripItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  thingsToCarry: string[];
  importantNotes: string[];
  faqs: TripFAQ[];
  isDemo: true;
  demoStatusNote: string;
  priceStatus: string;
  dateStatus: string;
}

export interface ExperienceCategory {
  slug: TripCategory;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  terrainTag: string;
}

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  environment: string;
  aspect: "landscape" | "portrait" | "wide";
  isDemoStock: true;
}

export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  isDemo: true;
}

export interface EnquiryPayload {
  fullName: string;
  mobileNumber: string;
  email?: string;
  interestedTrip: string;
  numberOfTravellers: number;
  preferredDate?: string;
  message: string;
  consent: boolean;
}

export interface EnquiryResponse {
  success: boolean;
  mode: "demo" | "live";
  referenceId: string;
  message: string;
  receivedAt: string;
}
