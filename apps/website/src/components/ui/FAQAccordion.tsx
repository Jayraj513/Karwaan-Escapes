"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { cn } from "@/lib/utils";

interface FAQEntry {
  question: string;
  answer: string;
  category?: string;
}

interface FAQAccordionProps {
  items: FAQEntry[];
  tone?: "light" | "dark";
}

export function FAQAccordion({ items, tone = "light" }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReduced = useReducedMotion();
  const isDark = tone === "dark";

  return (
    <div
      className={cn(
        "divide-y border-y",
        isDark
          ? "divide-stone/15 border-stone/15"
          : "divide-forest/15 border-forest/15"
      )}
    >
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <ScrollReveal key={item.question} delay={Math.min(idx * 0.05, 0.25)}>
            <div className="py-5">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="group flex w-full items-start justify-between gap-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                <div>
                  {item.category && (
                    <span
                      className={cn(
                        "mb-1.5 block font-mono text-[10px] tracking-[0.2em] uppercase",
                        isDark ? "text-gold" : "text-gold-muted"
                      )}
                    >
                      {item.category}
                    </span>
                  )}
                  <span
                    className={cn(
                      "font-display text-xl font-medium transition-colors sm:text-2xl",
                      isDark
                        ? "text-ivory group-hover:text-gold"
                        : "text-forest group-hover:text-gold-muted"
                    )}
                  >
                    {item.question}
                  </span>
                </div>

                {/* Animated architectural Plus/Minus icon */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-colors duration-300",
                    isDark
                      ? "border-stone/25 text-ivory"
                      : "border-forest/20 text-forest",
                    isOpen &&
                      (isDark
                        ? "border-gold bg-gold text-charcoal"
                        : "border-forest bg-forest text-ivory")
                  )}
                >
                  <span className="h-[1.5px] w-3 bg-current" />
                  <motion.span
                    animate={{
                      rotate: isOpen ? 90 : 0,
                      opacity: isOpen ? 0 : 1,
                    }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute h-3 w-[1.5px] bg-current"
                  />
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={
                      prefersReduced
                        ? { opacity: 1 }
                        : { height: 0, opacity: 0 }
                    }
                    animate={
                      prefersReduced
                        ? { opacity: 1 }
                        : { height: "auto", opacity: 1 }
                    }
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { height: 0, opacity: 0 }
                    }
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <p
                      className={cn(
                        "pt-4 pr-10 text-sm leading-relaxed",
                        isDark ? "text-stone" : "text-forest/80"
                      )}
                    >
                      {item.answer}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </ScrollReveal>
        );
      })}
    </div>
  );
}
