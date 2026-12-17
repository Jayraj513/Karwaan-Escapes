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
}

export function FAQAccordion({ items }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const prefersReduced = useReducedMotion();

  return (
    <div className="divide-y divide-stone/18 border-y border-stone/18">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <ScrollReveal key={item.question} delay={Math.min(idx * 0.05, 0.25)}>
            <div className="py-5">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="group flex min-h-[44px] w-full items-start justify-between gap-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                <div>
                  {item.category && (
                    <span className="mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-gold uppercase">
                      {item.category}
                    </span>
                  )}
                  <span className="font-display text-xl font-medium text-ivory transition-colors group-hover:text-gold sm:text-2xl">
                    {item.question}
                  </span>
                </div>

                {/* Animated architectural Plus/Minus icon */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center border transition-colors duration-300",
                    isOpen
                      ? "border-gold bg-gold text-charcoal"
                      : "border-stone/30 text-ivory group-hover:border-gold/60"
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
                    <p className="pt-4 pr-10 text-sm leading-relaxed text-stone">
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
