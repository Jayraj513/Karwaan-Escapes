import { MessageCircle, ShieldCheck } from "lucide-react";
import { Suspense } from "react";
import { AtmosphericParticles } from "@/components/atmosphere/AtmosphericParticles";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { PageHero } from "@/components/layout/PageHero";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";
import { getTrips } from "@/lib/api-client";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Enquiry & Trip Request",
  description:
    "Submit a trip enquiry or group travel request to Karwaan Escapes (currently running in owner-preview demo mode).",
  path: "/enquiry",
});

export default async function EnquiryPage() {
  const trips = await getTrips();
  const whatsappNumber = siteConfig.contact.whatsappNumber;

  return (
    <>
      <PageHero
        eyebrow="Booking & Enquiry"
        title="Plan Your Next Escape."
        description="Share which experience caught your eye, your group size, and your preferred travel window. All submissions currently run in transparent demo mode."
        image="/images/demo/group-plateau.jpg"
        imageAlt="Demo image of travellers on a highland plateau at sunrise"
        atmosphere="canopy-calm"
      />

      <section className="bg-charcoal/30 py-[clamp(3rem,6vw,5.5rem)] text-ivory">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <Suspense
                fallback={
                  <div className="border border-stone/20 bg-forest/30 p-8 text-sm text-stone">
                    Loading enquiry form…
                  </div>
                }
              >
                <EnquiryForm trips={trips} />
              </Suspense>
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <ScrollReveal delay={0.08}>
                <div className="relative overflow-hidden border border-stone/18 bg-forest p-7 text-ivory">
                  <AtmosphericParticles count={6} tone="dark" />
                  <div className="relative z-10">
                    <p className="font-mono text-[10px] tracking-[0.22em] text-gold uppercase">
                      Direct Channels
                    </p>
                    <h2 className="mt-2 font-display text-2xl font-medium">
                      WhatsApp &amp; Direct Support
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-stone">
                      Direct WhatsApp trip coordination is built into the site
                      configuration and will activate as soon as the official
                      business number is approved.
                    </p>
                    <div className="mt-6 border-t border-stone/15 pt-5">
                      {whatsappNumber ? (
                        <a
                          href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-gold px-5 py-3.5 text-xs font-semibold tracking-[0.18em] text-charcoal uppercase"
                        >
                          <MessageCircle
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                          Message on WhatsApp
                        </a>
                      ) : (
                        <div className="border border-stone/25 bg-charcoal/60 px-4 py-3 font-mono text-[11px] tracking-wider text-stone uppercase">
                          WhatsApp disabled until official number is confirmed
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </ScrollReveal>

              <ScrollReveal delay={0.14}>
                <div className="border border-stone/18 bg-forest/35 p-7">
                  <div className="flex items-center gap-2.5 text-ivory">
                    <ShieldCheck
                      className="h-4 w-4 text-gold"
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-xl font-medium">
                      Honest Demo Safeguards
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-stone">
                    <li>No payment is collected on this demo website.</li>
                    <li>
                      No fake confirmation emails or fabricated seat counts are
                      generated.
                    </li>
                    <li>
                      Validation uses Zod on both browser and API route
                      handlers, ready for Django REST Framework integration.
                    </li>
                  </ul>
                </div>
              </ScrollReveal>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}
