import { Info } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import {
  PoliciesContent,
  type PolicySectionItem,
} from "@/components/policies/PoliciesContent";
import { Container } from "@/components/ui/Container";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Policies (Draft Placeholders)",
  description:
    "Draft policy placeholders for Karwaan Escapes covering booking confirmation, cancellation terms, and privacy.",
  path: "/policies",
});

const POLICY_PLACEHOLDERS: PolicySectionItem[] = [
  {
    id: "booking-confirmation",
    shortLabel: "01. Booking Confirmation",
    title: "1. Booking Confirmation Policy (Placeholder)",
    body: "Final rules covering seat reservation, deposit vs. full payment requirements, and booking cut-off windows will be inserted here once confirmed by the business owner.",
  },
  {
    id: "cancellation-refunds",
    shortLabel: "02. Cancellations & Refunds",
    title: "2. Cancellation & Refund Policy (Placeholder)",
    body: "Exact cancellation slabs, rescheduling allowances, weather-related adjustments, and refund processing timelines are pending owner approval and must not be assumed from this draft.",
  },
  {
    id: "participant-guidelines",
    shortLabel: "03. Participant Guidelines",
    title: "3. Participant Guidelines & Responsibility (Placeholder)",
    body: "Approved trek conduct, environmental leave-no-trace commitments, health disclosures, and group coordination guidelines will be published prior to live batch launches.",
  },
  {
    id: "privacy-data",
    shortLabel: "04. Privacy & Data Handling",
    title: "4. Privacy & Data Handling (Placeholder)",
    body: "Currently, this website runs in preview mode without storing personal customer records in a production database. A complete privacy notice will accompany live backend deployment.",
  },
];

export default function PoliciesPage() {
  return (
    <>
      <PageHero
        eyebrow="Governance & Clarity"
        title="Policies & Terms (Placeholders)."
        description="Structured placeholders awaiting official business and legal confirmation before live bookings open."
        atmosphere="editorial-quiet"
      />

      <section className="bg-ivory py-16 text-forest md:py-24">
        <Container className="max-w-5xl">
          <ScrollReveal>
            <div className="mb-10 flex items-start gap-3 border border-forest/15 bg-ivory-soft p-4 text-xs leading-relaxed text-forest/85">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                aria-hidden="true"
              />
              <p>
                <strong className="font-semibold text-forest">
                  Draft Status:
                </strong>{" "}
                Nothing on this page constitutes binding commercial terms. All
                clauses below are structural placeholders for owner review.
              </p>
            </div>
          </ScrollReveal>

          <PoliciesContent sections={POLICY_PLACEHOLDERS} />
        </Container>
      </section>
    </>
  );
}
