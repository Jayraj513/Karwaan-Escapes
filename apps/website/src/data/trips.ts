import type { Trip } from "@/types/trip";

export const DEMO_TRIPS: Trip[] = [
  {
    id: "demo-sahyadri-ridge-traverse",
    slug: "sahyadri-ridge-traverse-demo",
    title: "Sahyadri Cloud-Ridge Traverse",
    category: "mountain-treks",
    categoryLabel: "Mountain Treks",
    destination: "Western Ghats Ridge Sector (Sample Route)",
    region: "Sahyadri Range",
    duration: "2 Days / 1 Night (Sample)",
    difficulty: "Moderate",
    shortDescription:
      "An illustrative ridge-walk itinerary exploring basalt escarpments, mist-filled valleys, and sunrise viewpoints across the Sahyadris.",
    longDescription:
      "This is a clearly labelled demonstration itinerary representing how Karwaan Escapes will present high-ridge Sahyadri treks once owner-approved routes, dates, and pricing are finalized. Designed around unhurried trail pacing, scenic ridge crossings, and an overnight mountain stay.",
    heroImage: "/images/demo/trek-ridge.jpg",
    heroImageAlt:
      "Demo landscape image representing a high Sahyadri mountain ridge trail",
    galleryImages: [
      {
        src: "/images/demo/hero-sahyadri.jpg",
        alt: "Demo image of layered misty mountain peaks at dawn",
        caption: "Demo visual — Early morning mist along high ridgelines",
      },
      {
        src: "/images/demo/forest-trail.jpg",
        alt: "Demo image of a moss-lined forest stone path",
        caption: "Demo visual — Shaded lower forest approach trail",
      },
    ],
    highlights: [
      "Sample highlight: Scenic basalt ridge ascent with panoramic valley views",
      "Sample highlight: Shaded forest approach through seasonal streams",
      "Sample highlight: Dawn ridge viewpoint and relaxed summit cadence",
      "Sample highlight: Small-group pacing without rushed checklists",
    ],
    itinerary: [
      {
        day: "Day 01",
        title: "Base Village Arrival & Forest Ascent (Sample)",
        summary:
          "Sample outline: Group assembly at the designated base point, trail briefing, gradual ascent through shaded forest paths to the high plateau, and sunset viewpoint observation.",
      },
      {
        day: "Day 02",
        title: "Sunrise Ridge Walk & Valley Descent (Sample)",
        summary:
          "Sample outline: Early morning walk along the upper ridge crest, unhurried descent via an alternate stone trail, and closing group meal before departure.",
      },
    ],
    inclusions: [
      "To be confirmed by Karwaan Escapes upon route approval (sample: trek leadership & trail guidance)",
      "To be confirmed: Overnight stay / camp logistics",
      "To be confirmed: Local meals during the trail window",
    ],
    exclusions: [
      "To be confirmed: Personal travel to and from the meeting point",
      "To be confirmed: Personal trekking gear and discretionary expenses",
    ],
    thingsToCarry: [
      "Sturdy hiking shoes with reliable grip",
      "2L reusable water bottles & personal hydration",
      "Weather-appropriate outer shell / rain layer",
      "Compact headlamp or torch with spare batteries",
      "Personal medication and sun protection",
    ],
    importantNotes: [
      "DEMO ENTRY: Route, duration, inclusions, and dates shown here are structural placeholders awaiting owner confirmation.",
      "Final batch schedules and fitness prerequisites are shared only after official trip release.",
    ],
    faqs: [
      {
        question: "Are dates and pricing confirmed for this trip?",
        answer:
          "Not yet. This entry is a demonstration template so you can preview the layout and submit an early expression of interest.",
      },
      {
        question: "How do I receive official batch details?",
        answer:
          "Submit an enquiry with your preferred month or group size, and Karwaan Escapes will share verified details once batches open.",
      },
    ],
    isDemo: true,
    demoStatusNote: "DEMO TRIP TEMPLATE — Awaiting owner-approved dates & pricing",
    priceStatus: "Price announced on confirmation",
    dateStatus: "Dates to be announced",
  },
  {
    id: "demo-wilderness-canopy-camp",
    slug: "evergreen-wilderness-camp-demo",
    title: "Evergreen Canopy Wilderness Camp",
    category: "camping-wilderness",
    categoryLabel: "Camping & Wilderness",
    destination: "Highland Forest Clearing (Sample Site)",
    region: "Western Ghats Foothills",
    duration: "2 Days / 1 Night (Sample)",
    difficulty: "Easy",
    shortDescription:
      "A sample slow-living camp experience focused on forest trails, open skies, lantern-lit evenings, and unhurried mornings in nature.",
    longDescription:
      "This demonstration entry previews Karwaan Escapes' wilderness camping format—built for travellers seeking quiet immersion away from crowded commercial campsites. All operational details, campsite locations, and batch schedules remain placeholders until owner approval.",
    heroImage: "/images/demo/wilderness-camp.jpg",
    heroImageAlt:
      "Demo landscape image representing a quiet forest clearing campsite at twilight",
    galleryImages: [
      {
        src: "/images/demo/forest-trail.jpg",
        alt: "Demo image of sunlit forest canopy trail",
        caption: "Demo visual — Guided afternoon walk beneath tall evergreens",
      },
      {
        src: "/images/demo/hero-sahyadri.jpg",
        alt: "Demo image of dawn mountain horizon",
        caption: "Demo visual — Misty morning horizon near camp",
      },
    ],
    highlights: [
      "Sample highlight: Secluded wilderness clearing surrounded by native forest",
      "Sample highlight: Slow evening gathering without loud commercial music",
      "Sample highlight: Guided morning nature walk along nearby ridge paths",
    ],
    itinerary: [
      {
        day: "Day 01",
        title: "Camp Arrival & Twilight Walk (Sample)",
        summary:
          "Sample outline: Afternoon check-in at the forest clearing, camp orientation, short dusk walk, and warm shared dinner under open skies.",
      },
      {
        day: "Day 02",
        title: "Dawn Trail & Slow Departure (Sample)",
        summary:
          "Sample outline: Sunrise tea overlooking the valley mist, gentle morning loop walk, breakfast, and unhurried wrap-up.",
      },
    ],
    inclusions: [
      "To be confirmed by Karwaan Escapes (sample: pitched tent accommodation & bedding)",
      "To be confirmed: Evening meal and morning breakfast",
      "To be confirmed: Camp host coordination",
    ],
    exclusions: [
      "To be confirmed: Transport to the camp base point",
      "To be confirmed: Personal warm layers and travel insurance",
    ],
    thingsToCarry: [
      "Warm fleece or evening layer for temperature drops",
      "Comfortable walking shoes",
      "Personal torch or headlamp",
      "Reusable water bottle and eco-friendly toiletries",
    ],
    importantNotes: [
      "DEMO ENTRY: Campsite specifications, capacity, and pricing are unconfirmed placeholders.",
    ],
    faqs: [
      {
        question: "Is this suitable for first-time campers?",
        answer:
          "In the sample format, wilderness camps are designed with approachable walking distances. Final suitability guidance will be published with approved trip details.",
      },
    ],
    isDemo: true,
    demoStatusNote: "DEMO TRIP TEMPLATE — Awaiting owner-approved dates & pricing",
    priceStatus: "Price announced on confirmation",
    dateStatus: "Dates to be announced",
  },
  {
    id: "demo-konkan-headland-escape",
    slug: "konkan-headland-coastal-escape-demo",
    title: "Konkan Headland & Quiet Cove Escape",
    category: "coastal-escapes",
    categoryLabel: "Coastal Escapes",
    destination: "Konkan Coastline (Sample Route)",
    region: "Konkan Belt",
    duration: "3 Days / 2 Nights (Sample)",
    difficulty: "Easy",
    shortDescription:
      "An illustrative coastal route tracing laterite cliff paths, hidden sandy coves, and calm Arabian Sea horizons.",
    longDescription:
      "This demonstration template showcases how Karwaan Escapes structures multi-day coastal getaways along the Konkan shoreline—pairing gentle headland walks with unhurried coastal stays. Exact villages, stays, and pricing will only be published after owner review.",
    heroImage: "/images/demo/konkan-coast.jpg",
    heroImageAlt:
      "Demo landscape image representing a quiet Konkan cove and green coastal headlands",
    galleryImages: [
      {
        src: "/images/demo/group-plateau.jpg",
        alt: "Demo image of small group walking along scenic highland/coastal ridge",
        caption: "Demo visual — Scenic headland walking stretches",
      },
      {
        src: "/images/demo/wilderness-camp.jpg",
        alt: "Demo image of dusk coastal/forest retreat setting",
        caption: "Demo visual — Quiet evening atmosphere away from city crowds",
      },
    ],
    highlights: [
      "Sample highlight: Cliffside walks overlooking secluded Arabian Sea coves",
      "Sample highlight: Golden-hour shoreline pauses and coastal heritage stops",
      "Sample highlight: Balanced pace blending light activity and coastal rest",
    ],
    itinerary: [
      {
        day: "Day 01",
        title: "Coastal Arrival & Sunset Headland (Sample)",
        summary:
          "Sample outline: Arrival at the coastal base, afternoon settle-in, and an easy walk to a west-facing headland for sunset.",
      },
      {
        day: "Day 02",
        title: "Cove-to-Cove Trail Exploration (Sample)",
        summary:
          "Sample outline: Morning trail connecting quiet coves and coastal plateaus, afternoon downtime by the water, and evening group gathering.",
      },
      {
        day: "Day 03",
        title: "Morning Shore Walk & Return (Sample)",
        summary:
          "Sample outline: Early walk along the shoreline, relaxed coastal breakfast, and departure.",
      },
    ],
    inclusions: [
      "To be confirmed by Karwaan Escapes (sample: coastal homestay/retreat accommodation)",
      "To be confirmed: Selected local coastal meals and guided walks",
    ],
    exclusions: [
      "To be confirmed: Intercity transit and optional water activities",
    ],
    thingsToCarry: [
      "Breathable cotton/linen clothing and sun hat",
      "Walking sandals or trail shoes for rocky headlands",
      "Reef-safe sunscreen and reusable water bottle",
    ],
    importantNotes: [
      "DEMO ENTRY: Coastal route stops, seasonal availability, and pricing are placeholders awaiting owner approval.",
    ],
    faqs: [
      {
        question: "What season works best for coastal escapes?",
        answer:
          "Seasonality and exact departure calendars will be confirmed by the Karwaan Escapes team prior to public launch.",
      },
    ],
    isDemo: true,
    demoStatusNote: "DEMO TRIP TEMPLATE — Awaiting owner-approved dates & pricing",
    priceStatus: "Price announced on confirmation",
    dateStatus: "Dates to be announced",
  },
  {
    id: "demo-highland-group-circuit",
    slug: "western-ghats-group-circuit-demo",
    title: "Highland Plateau & Valley Group Circuit",
    category: "group-adventures",
    categoryLabel: "Group Adventures",
    destination: "Highland Circuit (Sample Route)",
    region: "Western Ghats",
    duration: "3 Days / 2 Nights (Sample)",
    difficulty: "Moderate",
    shortDescription:
      "A sample small-group overland and ridge-walking circuit designed for meaningful shared experiences across valleys and viewpoints.",
    longDescription:
      "Created as an illustrative template for Karwaan Escapes' signature group adventures—bringing solo travellers and small friend groups together across scenic mountain passes, forest trails, and memorable campfire evenings. All operational specifics are pending owner sign-off.",
    heroImage: "/images/demo/group-plateau.jpg",
    heroImageAlt:
      "Demo landscape image representing a small adventure group crossing a misty highland plateau",
    galleryImages: [
      {
        src: "/images/demo/trek-ridge.jpg",
        alt: "Demo image of trekkers on ridge trail",
        caption: "Demo visual — Traversing dramatic plateau edges",
      },
      {
        src: "/images/demo/forest-trail.jpg",
        alt: "Demo image of forest stone trail",
        caption: "Demo visual — Winding forest approaches",
      },
    ],
    highlights: [
      "Sample highlight: Curated small-group dynamic built for genuine connection",
      "Sample highlight: Diverse terrain combining highland plateaus and forest trails",
      "Sample highlight: Deliberate rhythm with space for photography and quiet reflection",
    ],
    itinerary: [
      {
        day: "Day 01",
        title: "Group Rendezvous & Highland Drive (Sample)",
        summary:
          "Sample outline: Group introductions, scenic highland transit, light orientation walk, and welcome dinner.",
      },
      {
        day: "Day 02",
        title: "Signature Plateau Traverse (Sample)",
        summary:
          "Sample outline: Full-day guided trail across highland ridgelines and valley overlooks, followed by a relaxed group evening.",
      },
      {
        day: "Day 03",
        title: "Forest Waterfall / Valley Trail & Farewell (Sample)",
        summary:
          "Sample outline: Morning forest walk, closing reflections, and return journey.",
      },
    ],
    inclusions: [
      "To be confirmed by Karwaan Escapes (sample: group stays, curated trail coordination, and shared meals)",
    ],
    exclusions: [
      "To be confirmed: Personal travel arrangements to assembly city and personal gear",
    ],
    thingsToCarry: [
      "Daypack (20–30L) for trail essentials",
      "Broken-in trekking shoes",
      "Quick-dry layers and light windbreaker",
      "Reusable bottle and personal essentials",
    ],
    importantNotes: [
      "DEMO ENTRY: Group sizes, departure dates, and pricing are unconfirmed placeholders.",
    ],
    faqs: [
      {
        question: "Can solo travellers join group adventures?",
        answer:
          "Yes—small-group adventures are structured to be welcoming for solo explorers as well as friends. Exact group limits will be confirmed once trips launch.",
      },
    ],
    isDemo: true,
    demoStatusNote: "DEMO TRIP TEMPLATE — Awaiting owner-approved dates & pricing",
    priceStatus: "Price announced on confirmation",
    dateStatus: "Dates to be announced",
  },
];
