import { CloudLayer } from "@/components/atmosphere/CloudLayer";
import { AnimatedText } from "@/components/motion/AnimatedText";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Container } from "@/components/ui/Container";

const PILLARS = [
  {
    number: "01",
    title: "Thoughtfully Curated Journeys",
    description:
      "Every itinerary is structured around trail flow, natural light, and meaningful rest stops—rather than rushing from one crowded photo point to the next.",
  },
  {
    number: "02",
    title: "Small Group Experiences",
    description:
      "Intimate group sizes preserve the quiet of the trail, leave room for unhurried conversation, and make solo travellers feel at home from day one.",
  },
  {
    number: "03",
    title: "Explore Beyond the Ordinary",
    description:
      "We focus on lesser-known ridgelines, tucked-away forest clearings, and calm coastal coves where landscapes still set the pace.",
  },
  {
    number: "04",
    title: "People Who Make Every Journey Special",
    description:
      "Great travel is remembered for the company you keep—warm hosts, curious fellow explorers, and shared moments around camp after the hike.",
  },
] as const;

export function WhyKarwaanSection() {
  return (
    <section
      aria-labelledby="why-karwaan-heading"
      className="relative overflow-hidden border-t editorial-rule bg-charcoal py-24 text-ivory md:py-32"
    >
      <CloudLayer tone="dark" intensity="subtle" />

      <Container className="relative z-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-4">
            <p className="font-mono text-[11px] font-medium tracking-[0.24em] text-gold uppercase">
              04 — Why Karwaan
            </p>
            <AnimatedText
              as="h2"
              text="Built for Travellers, Not Tourists."
              className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-ivory sm:text-5xl"
            />
            <p className="mt-5 text-sm leading-relaxed text-stone">
              Our philosophy prioritizes thoughtful pacing, authentic outdoor
              settings, and honest communication over high-volume tour buses.
            </p>
          </ScrollReveal>

          <div className="divide-y divide-stone/15 border-y border-stone/15 lg:col-span-8">
            {PILLARS.map((pillar, idx) => (
              <ScrollReveal
                key={pillar.number}
                direction="left"
                delay={idx * 0.06}
              >
                <div className="group grid grid-cols-1 gap-4 py-8 transition-colors duration-300 hover:bg-forest/20 sm:grid-cols-12 sm:items-baseline sm:px-4">
                  <span className="font-mono text-xs tracking-[0.22em] text-gold transition-transform duration-300 group-hover:translate-x-1 sm:col-span-2">
                    {pillar.number}
                  </span>
                  <h3 className="font-display text-2xl font-medium text-ivory transition-colors duration-300 group-hover:text-gold sm:col-span-5 sm:text-3xl">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-stone sm:col-span-5">
                    {pillar.description}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
