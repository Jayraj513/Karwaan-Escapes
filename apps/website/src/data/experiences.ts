import type { ExperienceCategory } from "@/types/trip";

export const EXPERIENCE_CATEGORIES: ExperienceCategory[] = [
  {
    slug: "mountain-treks",
    title: "Mountain Treks",
    subtitle: "High Ridges & Monsoon Passes",
    description:
      "Ascend dramatic Sahyadri escarpments, cloud-draped plateaus, and timeless stone trails crafted for steady, unhurried exploration.",
    image: "/images/demo/trek-ridge.jpg",
    imageAlt:
      "Demo editorial illustration: two trekkers hiking along a misty green mountain ridgeline",
    terrainTag: "Elevation & Trail",
  },
  {
    slug: "camping-wilderness",
    title: "Camping & Wilderness",
    subtitle: "Quiet Nights Under Tall Canopies",
    description:
      "Disconnect beneath starlit skies in secluded forest clearings and alpine meadows, anchored by warmth, silence, and open air.",
    image: "/images/demo/wilderness-camp.jpg",
    imageAlt:
      "Demo editorial illustration: a wilderness campsite tent glowing warmly in a misty forest clearing at dusk",
    terrainTag: "Forest & Meadow",
  },
  {
    slug: "coastal-escapes",
    title: "Coastal Escapes",
    subtitle: "Konkan Headlands & Quiet Coves",
    description:
      "Trace rugged coastal cliffs down to calm turquoise coves, weathered forts, and slow golden evenings by the Arabian Sea.",
    image: "/images/demo/konkan-coast.jpg",
    imageAlt:
      "Demo editorial illustration: a quiet curved Konkan coastal cove surrounded by green headlands at golden hour",
    terrainTag: "Coast & Tide",
  },
  {
    slug: "group-adventures",
    title: "Group Adventures",
    subtitle: "Shared Trails, Lasting Connections",
    description:
      "Small, thoughtfully paced journeys designed so solo travellers and friends alike find rhythm, conversation, and shared discovery.",
    image: "/images/demo/group-plateau.jpg",
    imageAlt:
      "Demo editorial illustration: a small group of travellers walking across a misty highland plateau at sunrise",
    terrainTag: "Community & Route",
  },
];
