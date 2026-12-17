"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface AnimatedTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  delay?: number;
  immediate?: boolean;
  className?: string;
}

export function AnimatedText({
  text,
  as: Tag = "h2",
  delay = 0,
  immediate = false,
  className,
}: AnimatedTextProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={cn("overflow-hidden", className)}>
      <motion.span
        className="inline-block"
        initial={{ opacity: 0, y: "28%" }}
        {...(immediate
          ? { animate: { opacity: 1, y: "0%" } }
          : {
              whileInView: { opacity: 1, y: "0%" },
              viewport: { once: true, amount: 0.2 },
            })}
        transition={{
          duration: 0.72,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {text}
      </motion.span>
    </Tag>
  );
}
