import { Compass, Info, Users } from "lucide-react";
import { AtmosphericBackground } from "@/components/atmosphere/AtmosphericBackground";
import { PageHero } from "@/components/layout/PageHero";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ParallaxImage } from "@/components/motion/ParallaxImage";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "About Karwaan Escapes",
  description:
    "Learn about the Karwaan Escapes philosophy around small-group trekking, wilderness camping, and coastal exploration.",
  path: "/about",
});

const GUIDING_STAGES = [
  {
    step: "01",
    label: "Route Selection",
    title: "Landscapes Beyond Crowded Checklists",
    copy: "Choosing Sahyadri ridges, quiet forest clearings, and tucked-away Konkan headlands where nature sets the tempo.",
  },
  {
    step: "02",
    label: "Group Rhythm",
    title: "Small-Group Presence & Belonging",
    copy: "Structuring trips so solo explorers and friend groups share trails comfortably without feeling rushed.",
  },
  {
    step: "03",
    label: "Preparation",
    title: "Clear Expectations Before Departure",
    copy: "Publishing honest trail outlines, gear guidance, and clear communication once each itinerary is owner-approved.",
  },
  {
    step: "04",
    label: "Future Growth",
    title: "Built Cleanly for Real Operations",
    copy: "Starting with a transparent public showcase and evolving gradually into verified bookings and trek coordination.",
  },
] as const;

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About The Brand"
        title="Travel Built on Pacing, Landscape, and Shared Presence."
        description="An editorial overview of Karwaan Escapes—structured cleanly so official founder notes and company milestones can be added upon owner approval."
        image="/images/demo/hero-sahyadri.jpg"
        imageAlt="Demo image of misty Sahyadri peaks at sunrise"
        atmosphere="alpine-clouds"
      />

      <section className="relative overflow-hidden bg-ivory py-16 text-forest md:py-24">
        <Container className="relative z-10">
          <ScrollReveal>
            <div className="mb-12 flex items-start gap-3 border border-forest/15 bg-ivory-soft p-4 text-xs leading-relaxed text-forest/85">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-gold-muted"
                aria-hidden="true"
              />
              <p>
                <strong className="font-semibold text-forest">
                  Editable Brand Placeholder:
                </strong>{" "}
                Per project guidelines, no founder names, founding years, past
                headcounts, or unverified safety certifications are invented
                here. The copy below sets the editorial tone pending owner
                review.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <ScrollReveal direction="right" className="lg:col-span-6">
              <p className="font-mono text-[11px] tracking-[0.22em] text-gold-muted uppercase">
                The Name &amp; Idea
              </p>
              <AnimatedText
                as="h2"
                text='Why "Karwaan"?'
                className="mt-3 font-display text-3xl font-medium text-forest sm:text-5xl"
              />
              <p className="mt-5 text-base leading-relaxed text-forest/80">
                A <em>karwaan</em> is a travelling caravan—a group moving
                together across shifting terrain, bound not by hurry, but by
                curiosity for what lies beyond the ridge.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-forest/75">
                Karwaan Escapes brings that spirit to modern outdoor travel:
                mountain treks through the Sahyadris, unhurried nights in
                wilderness clearings, and quiet escapes along the Konkan coast.
              </p>
            </ScrollReveal>

            <ScrollReveal direction="scale" delay={0.08} className="lg:col-span-6">
              <div className="group overflow-hidden bg-charcoal">
                <ParallaxImage
                  src="/images/demo/wilderness-camp.jpg"
                  alt="Demo editorial visual of a quiet wilderness camp tent at twilight"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  offset={24}
                  hoverZoom
                  className="aspect-[16/10] w-full"
                />
              </div>
            </ScrollReveal>
          </div>

          {/* Animated Brand Ethos & Journey Stages */}
          <div className="mt-24 border-t editorial-rule-dark pt-16">
            <ScrollReveal>
              <p className="font-mono text-[11px] tracking-[0.22em] text-gold-muted uppercase">
                Brand Rhythm (Editorial Ethos)
              </p>
              <AnimatedText
                as="h2"
                text="How Every Journey Takes Shape."
                className="mt-3 font-display text-3xl font-medium text-forest sm:text-5xl"
              />
            </ScrollReveal>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {GUIDING_STAGES.map((item, idx) => (
                <ScrollReveal key={item.step} delay={idx * 0.08} direction="up">
                  <div className="group flex h-full flex-col border border-forest/15 bg-ivory-soft/65 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-forest/40">
                    <div className="flex items-center justify-between border-b border-forest/12 pb-3">
                      <span className="font-mono text-xs font-medium tracking-widest text-gold-muted">
                        {item.step}
                      </span>
                      <span className="font-mono text-[10px] tracking-[0.18em] text-stone-dark uppercase">
                        {item.label}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-medium text-forest">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-forest/75">
                      {item.copy}
                    </p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>

          <div className="mt-20 grid grid-cols-1 gap-8 border-t editorial-rule-dark pt-16 md:grid-cols-2">
            <ScrollReveal direction="up">
              <div className="h-full border border-forest/15 bg-ivory-soft/70 p-8 transition-colors duration-300 hover:border-forest/35">
                <Compass
                  className="h-5 w-5 text-gold-muted"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-display text-2xl font-medium text-forest">
                  Our Approach to Terrain
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-forest/80">
                  We prioritize landscapes with room to breathe—ridgelines at
                  dawn, forest trails after rain, and coastal headlands far from
                  noisy tourist strips.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={0.08}>
              <div className="h-full border border-forest/15 bg-ivory-soft/70 p-8 transition-colors duration-300 hover:border-forest/35">
                <Users
                  className="h-5 w-5 text-gold-muted"
                  aria-hidden="true"
                />
                <h3 className="mt-4 font-display text-2xl font-medium text-forest">
                  Team &amp; Trek Leaders (Placeholder)
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-forest/80">
                  Verified founder profiles, trek leader introductions, and
                  operational credentials will be published in this section once
                  supplied and approved by the Karwaan Escapes team.
                </p>
              </div>
            </ScrollReveal>
          </div>

          <ScrollReveal direction="scale">
            <div className="relative mt-16 overflow-hidden border border-forest/15 bg-forest p-8 text-ivory sm:p-10">
              <AtmosphericBackground variant="canopy-calm" tone="dark" />
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
                <div>
                  <h3 className="font-display text-3xl font-medium">
                    Ready to Preview Sample Trips?
                  </h3>
                  <p className="mt-2 text-sm text-stone">
                    Explore the demo routes or reach out with questions.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <ButtonLink href="/trips" variant="gold">
                    Explore Trips
                  </ButtonLink>
                  <ButtonLink href="/enquiry" variant="outline-light">
                    Enquire Now
                  </ButtonLink>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </Container>
      </section>
    </>
  );
}
