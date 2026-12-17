"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <>
      <motion.header
        initial={prefersReduced ? false : { y: -14, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled
            ? "border-b border-stone/15 bg-charcoal/92 py-3.5 backdrop-blur-md"
            : "bg-gradient-to-b from-charcoal/80 via-charcoal/35 to-transparent py-5"
        )}
      >
        <Container className="flex items-center justify-between gap-6">
          <BrandLogo variant="light" />

          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-6 lg:flex xl:gap-8"
          >
            {siteConfig.navigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative py-1.5 text-xs font-medium tracking-[0.2em] uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold",
                    isActive
                      ? "text-gold"
                      : "text-ivory/85 hover:text-ivory"
                  )}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      aria-hidden="true"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                      className="absolute inset-x-0 -bottom-0.5 h-px bg-gold"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link
              href="/enquiry"
              className="group inline-flex items-center gap-2 border border-gold/65 bg-gold/10 px-4 py-2.5 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase transition-all duration-300 hover:bg-gold hover:text-charcoal active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              Enquire
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 items-center justify-center border border-stone/25 text-ivory transition-colors hover:border-gold hover:text-gold lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </Container>
      </motion.header>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col bg-charcoal px-6 py-6 lg:hidden"
          >
            <div className="flex items-center justify-between border-b border-stone/15 pb-5">
              <BrandLogo variant="light" onClick={() => setDrawerOpen(false)} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center border border-stone/25 text-ivory transition-colors hover:border-gold hover:text-gold"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile Links"
              className="mt-10 flex flex-1 flex-col gap-2"
            >
              {siteConfig.navigation.map((item, idx) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <motion.div
                    key={item.href}
                    initial={
                      prefersReduced ? undefined : { opacity: 0, x: -16 }
                    }
                    animate={prefersReduced ? undefined : { opacity: 1, x: 0 }}
                    transition={{ delay: 0.045 * idx, duration: 0.32 }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={cn(
                        "flex items-center justify-between border-b border-stone/10 py-4 font-display text-3xl tracking-wide transition-colors",
                        isActive ? "text-gold" : "text-ivory hover:text-gold"
                      )}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs text-stone/60">
                        0{idx + 1}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Link
                  href="/trips"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center justify-center border border-ivory/30 px-5 py-3.5 text-xs font-semibold tracking-[0.18em] text-ivory uppercase hover:border-gold hover:text-gold"
                >
                  Explore Trips
                </Link>
                <Link
                  href="/enquiry"
                  onClick={() => setDrawerOpen(false)}
                  className="inline-flex items-center justify-center bg-gold px-5 py-3.5 text-xs font-semibold tracking-[0.18em] text-charcoal uppercase"
                >
                  Plan Your Escape
                </Link>
              </div>
            </nav>

            <div className="border-t border-stone/15 pt-5 text-xs text-stone">
              <p className="font-mono tracking-wider uppercase text-gold/80">
                Preview Mode — Demo Content
              </p>
              <p className="mt-1 text-stone/80">
                Official contact channels will appear here once approved.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
