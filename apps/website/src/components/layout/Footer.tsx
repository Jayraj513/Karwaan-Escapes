import Link from "next/link";
import { MistLayer } from "@/components/atmosphere/MistLayer";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-stone/20 bg-charcoal/85 text-ivory backdrop-blur-md">
      <MistLayer tone="dark" className="opacity-65" />

      <Container className="relative z-10 py-16 md:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <ScrollReveal className="lg:col-span-5">
            <BrandLogo variant="light" />
            <p className="mt-6 max-w-md text-sm leading-relaxed text-stone">
              {siteConfig.description}
            </p>
            <div className="mt-6 inline-block border border-stone/20 bg-forest/40 px-3.5 py-2 font-mono text-[11px] tracking-wider text-stone uppercase">
              Public Website Demo — Unapproved dates, prices &amp; contacts
              omitted
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <ScrollReveal delay={0.06}>
              <h2 className="font-mono text-[11px] font-medium tracking-[0.22em] text-gold uppercase">
                Experiences
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-stone">
                {siteConfig.footerLinks.explore.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-ivory"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </ScrollReveal>

            <ScrollReveal delay={0.12}>
              <h2 className="font-mono text-[11px] font-medium tracking-[0.22em] text-gold uppercase">
                Explore
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-stone">
                {siteConfig.footerLinks.company.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-block transition-all duration-200 hover:translate-x-1 hover:text-ivory"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </ScrollReveal>

            <ScrollReveal delay={0.18} className="col-span-2 sm:col-span-1">
              <h2 className="font-mono text-[11px] font-medium tracking-[0.22em] text-gold uppercase">
                Connect
              </h2>
              <div className="mt-4 space-y-3 text-sm text-stone">
                <p>
                  <span className="block text-[11px] uppercase tracking-wider text-stone/60">
                    Phone / WhatsApp
                  </span>
                  <span>
                    {siteConfig.contact.whatsappNumber ||
                      "Pending owner approval"}
                  </span>
                </p>
                <p>
                  <span className="block text-[11px] uppercase tracking-wider text-stone/60">
                    Email
                  </span>
                  <span>
                    {siteConfig.contact.email || "Pending owner approval"}
                  </span>
                </p>
                <p>
                  <span className="block text-[11px] uppercase tracking-wider text-stone/60">
                    Social Channels
                  </span>
                  <span>Instagram &amp; YouTube links pending confirmation</span>
                </p>
              </div>
            </ScrollReveal>
          </div>
        </div>

        <ScrollReveal delay={0.2}>
          <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-stone/15 pt-8 text-xs text-stone/75 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {siteConfig.name}. Brand &amp; demo
              preview.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href="/policies"
                className="transition-colors hover:text-ivory"
              >
                Policies (Placeholder)
              </Link>
              <Link href="/faqs" className="transition-colors hover:text-ivory">
                FAQs
              </Link>
              <Link href="/enquiry" className="text-gold hover:underline">
                Enquiry Form
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </Container>
    </footer>
  );
}
