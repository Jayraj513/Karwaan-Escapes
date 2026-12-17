export const siteConfig = {
  name: "Karwaan Escapes",
  tagline: "Walk Beyond the Familiar.",
  subTagline: "Find your trail. Discover your people. Experience the journey.",
  description:
    "Karwaan Escapes is a trekking, wilderness camping, coastal getaway, and small-group adventure travel brand exploring trails from the Sahyadris to the Konkan coastline.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://karwaanescapes.example",
  isDemoSite: true,
  contact: {
    // Intentionally null until owner approves official channels
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null,
    phoneDisplay: null as string | null,
    email: null as string | null,
    baseLocation: "Western Ghats & Konkan Region (Details upon confirmation)",
    instagramHandle: null as string | null,
    youtubeHandle: null as string | null,
  },
  navigation: [
    { label: "Home", href: "/" },
    { label: "Trips", href: "/trips" },
    { label: "About", href: "/about" },
    { label: "Gallery", href: "/gallery" },
    { label: "Contact", href: "/contact" },
  ],
  footerLinks: {
    explore: [
      { label: "All Demo Trips", href: "/trips" },
      { label: "Mountain Treks", href: "/trips?category=mountain-treks" },
      { label: "Camping & Wilderness", href: "/trips?category=camping-wilderness" },
      { label: "Coastal Escapes", href: "/trips?category=coastal-escapes" },
      { label: "Group Adventures", href: "/trips?category=group-adventures" },
    ],
    company: [
      { label: "About Karwaan", href: "/about" },
      { label: "Visual Gallery", href: "/gallery" },
      { label: "FAQs", href: "/faqs" },
      { label: "Enquire / Request", href: "/enquiry" },
      { label: "Contact", href: "/contact" },
      { label: "Policies (Draft)", href: "/policies" },
    ],
  },
} as const;
