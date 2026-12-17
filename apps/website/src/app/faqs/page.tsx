import { PageHero } from "@/components/layout/PageHero";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { FAQAccordion } from "@/components/ui/FAQAccordion";
import { getFAQs } from "@/lib/api-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Frequently Asked Questions",
  description:
    "Common questions about Karwaan Escapes demo trips, enquiries, group travel, and upcoming policy updates.",
  path: "/faqs",
});

export default async function FAQsPage() {
  const faqs = await getFAQs();

  return (
    <>
      <PageHero
        eyebrow="Questions & Clarity"
        title="Frequently Asked Questions."
        description="Honest answers regarding the current demo preview, upcoming trip releases, and how future enquiries will work."
        atmosphere="editorial-quiet"
      />

      <section className="bg-charcoal/30 py-[clamp(3rem,6vw,5.5rem)] text-ivory">
        <Container className="max-w-4xl">
          <FAQAccordion items={faqs} />

          <ScrollReveal delay={0.08}>
            <div className="mt-14 border border-stone/20 bg-forest/45 p-8 text-center">
              <h2 className="font-display text-3xl font-medium text-ivory">
                Have Another Question?
              </h2>
              <p className="mt-2 text-sm text-stone">
                Use the enquiry form to preview how travellers can reach out
                with trip-specific questions.
              </p>
              <div className="mt-6">
                <ButtonLink href="/enquiry" variant="gold">
                  Go to Enquiry Form
                </ButtonLink>
              </div>
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </>
  );
}
