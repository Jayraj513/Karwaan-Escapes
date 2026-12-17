import type { FAQItem } from "@/types/trip";

export const DEMO_FAQS: FAQItem[] = [
  {
    id: "faq-demo-status",
    category: "Website & Demo Status",
    question: "Are the trips, dates, and itineraries shown currently open for live booking?",
    answer:
      "This website is currently an interactive public preview for Karwaan Escapes. All trip routes shown are labelled DEMO templates—official departure dates, inclusions, and pricing will be published once confirmed by the business owner.",
    isDemo: true,
  },
  {
    id: "faq-enquiry",
    category: "Enquiries & Booking Process",
    question: "How does the enquiry form work right now?",
    answer:
      "Submitting the enquiry form validates your details and demonstrates the booking-request workflow in demo mode. Live email, WhatsApp, and payment gateway integrations will be enabled only after official owner approval.",
    isDemo: true,
  },
  {
    id: "faq-solo",
    category: "Group Travel",
    question: "Can solo travellers join Karwaan Escapes group journeys?",
    answer:
      "Yes—Karwaan Escapes is being shaped around welcoming, small-group adventure travel where solo travellers and friend groups feel equally at ease. Specific group size guidelines will accompany each approved trip.",
    isDemo: true,
  },
  {
    id: "faq-fitness",
    category: "Preparation & Gear",
    question: "What level of fitness or gear is required for mountain treks?",
    answer:
      "Each approved trip will carry a confirmed difficulty indicator along with a tailored 'Things to Carry' checklist covering footwear, hydration, weather layers, and trail essentials.",
    isDemo: true,
  },
  {
    id: "faq-policies",
    category: "Cancellations & Policies",
    question: "Where can I find the official cancellation and refund policy?",
    answer:
      "Placeholder policy outlines are available on our Policies page. Exact booking confirmation windows, deposit rules, and refund terms will be finalized and published before live bookings open.",
    isDemo: true,
  },
];
