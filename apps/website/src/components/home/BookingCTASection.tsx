import { ArrowRight, MessageCircle } from "lucide-react";
import { AtmosphericBackground } from "@/components/atmosphere/AtmosphericBackground";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";

export function BookingCTASection() {
  const whatsappNumber = siteConfig.contact.whatsappNumber;

  return (
    <section
      aria-labelledby="cta-heading"
      className="relative overflow-hidden bg-forest py-24 text-ivory md:py-32"
    >
      <AtmosphericBackground variant="coastal-dusk" tone="dark" />

      <Container className="relative z-10">
        <ScrollReveal direction="scale">
          <div className="mx-auto max-w-3xl border border-stone/20 bg-charcoal/60 p-8 text-center backdrop-blur-sm sm:p-14">
            <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
              Begin Your Enquiry
            </p>
            <AnimatedText
              as="h2"
              text="Your Next Story Starts Here."
              className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-ivory sm:text-6xl"
            />
            <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-stone sm:text-base">
              Preview our sample routes or send an early expression of interest
              through the enquiry form. Official batch openings and WhatsApp
              support will activate upon owner confirmation.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
              <ButtonLink href="/trips" variant="gold">
                Explore Trips
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/enquiry" variant="outline-light">
                Enquire Now
              </ButtonLink>
            </div>

            <div className="mt-8 border-t border-stone/15 pt-5 text-xs text-stone">
              {whatsappNumber ? (
                <a
                  href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gold hover:underline"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider uppercase text-stone/80">
                  <MessageCircle
                    className="h-3.5 w-3.5 text-gold/70"
                    aria-hidden="true"
                  />
                  WhatsApp CTA configurable — awaiting approved business number
                </span>
              )}
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </section>
  );
}
