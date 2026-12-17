"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { cn } from "@/lib/utils";

export interface PolicySectionItem {
  id: string;
  shortLabel: string;
  title: string;
  body: string;
}

interface PoliciesContentProps {
  sections: PolicySectionItem[];
}

export function PoliciesContent({ sections }: PoliciesContentProps) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0.1 }
    );

    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <aside className="lg:col-span-4">
        <nav
          aria-label="Policy sections"
          className="border border-forest/15 bg-ivory-soft p-6 lg:sticky lg:top-28"
        >
          <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-gold-muted uppercase">
            Sections Index
          </p>
          <ul className="mt-4 space-y-2">
            {sections.map((section) => {
              const isActive = activeId === section.id;
              return (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    onClick={() => setActiveId(section.id)}
                    className={cn(
                      "relative flex items-center gap-3 py-2 pl-3 text-sm transition-colors",
                      isActive
                        ? "font-semibold text-forest"
                        : "text-forest/65 hover:text-forest"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId={
                          prefersReduced ? undefined : "policy-active-bar"
                        }
                        transition={{
                          type: "spring",
                          stiffness: 350,
                          damping: 30,
                        }}
                        className="absolute inset-y-1 left-0 w-0.5 bg-gold-muted"
                        aria-hidden="true"
                      />
                    )}
                    <span>{section.shortLabel}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="space-y-8 lg:col-span-8">
        {sections.map((section, idx) => (
          <ScrollReveal key={section.id} delay={idx * 0.05}>
            <article
              id={section.id}
              className="scroll-mt-28 border border-forest/15 bg-ivory-soft/55 p-7 transition-colors duration-300 hover:border-forest/35"
            >
              <h2 className="font-display text-2xl font-medium text-forest">
                {section.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest/80">
                {section.body}
              </p>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
