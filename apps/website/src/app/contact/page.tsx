import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { AtmosphericBackground } from "@/components/atmosphere/AtmosphericBackground";
import { PageHero } from "@/components/layout/PageHero";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Contact information placeholders and enquiry options for Karwaan Escapes.",
  path: "/contact",
});

export default function ContactPage() {
  const cards = [
    {
      icon: Phone,
      title: "Phone",
      body:
        siteConfig.contact.phoneDisplay ||
        "Official contact number pending owner approval.",
    },
    {
      icon: MessageCircle,
      title: "WhatsApp",
      body:
        siteConfig.contact.whatsappNumber ||
        "WhatsApp CTA will activate once approved business number is supplied.",
    },
    {
      icon: Mail,
      title: "Email",
      body:
        siteConfig.contact.email ||
        "Official contact email pending owner confirmation.",
    },
    {
      icon: MapPin,
      title: "Regions",
      body: siteConfig.contact.baseLocation,
    },
  ];

  return (
    <>
      <PageHero
        eyebrow="Connect"
        title="Reach Out to Karwaan Escapes."
        description="Official phone numbers, WhatsApp, email addresses, and social links are intentionally withheld until confirmed by the business owner."
        image="/images/demo/forest-trail.jpg"
        imageAlt="Demo image of a misty forest trail"
        atmosphere="canopy-calm"
      />

      <section className="bg-ivory py-16 text-forest md:py-24">
        <Container>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {cards.map((item, idx) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={item.title} delay={idx * 0.06}>
                  <div className="h-full border border-forest/15 bg-ivory-soft p-7 transition-all duration-300 hover:-translate-y-1 hover:border-forest/40">
                    <Icon
                      className="h-5 w-5 text-gold-muted"
                      aria-hidden="true"
                    />
                    <h2 className="mt-4 font-display text-2xl font-medium">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm text-forest/75">{item.body}</p>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>

          <ScrollReveal direction="scale" delay={0.1}>
            <div className="relative mt-12 overflow-hidden border border-forest/20 bg-forest p-8 text-ivory sm:p-12">
              <AtmosphericBackground variant="coastal-dusk" tone="dark" />
              <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-xl">
                  <p className="font-mono text-[11px] tracking-[0.22em] text-gold uppercase">
                    Interactive Preview
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
                    Test the Trip Enquiry Flow
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-stone">
                    Preview our validated enquiry experience while official
                    communication channels are being finalized.
                  </p>
                </div>
                <ButtonLink href="/enquiry" variant="gold">
                  Open Enquiry Form
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </>
  );
}
