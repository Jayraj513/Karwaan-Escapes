"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AnimatedSectionProps {
  children: ReactNode;
  id?: string;
  ariaLabelledby?: string;
  className?: string;
  withTopRule?: boolean;
  ruleTone?: "light" | "dark";
}

export function AnimatedSection({
  children,
  id,
  ariaLabelledby,
  className,
  withTopRule = false,
  ruleTone = "dark",
}: AnimatedSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledby}
      className={cn("relative overflow-hidden", className)}
    >
      {withTopRule && (
        <motion.div
          aria-hidden="true"
          initial={prefersReduced ? false : { scaleX: 0 }}
          whileInView={prefersReduced ? undefined : { scaleX: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "h-px w-full origin-left",
            ruleTone === "dark" ? "bg-forest/15" : "bg-stone/20"
          )}
        />
      )}
      {children}
    </section>
  );
}
