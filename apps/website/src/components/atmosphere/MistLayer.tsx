"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface MistLayerProps {
  tone?: "dark" | "light";
  className?: string;
}

export function MistLayer({ tone = "dark", className }: MistLayerProps) {
  const prefersReduced = useReducedMotion();

  const mistColor =
    tone === "light"
      ? "rgba(20, 37, 29, 0.045)"
      : "rgba(185, 181, 168, 0.09)";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden",
        className
      )}
    >
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: ["-6%", "6%", "-6%"], opacity: [0.45, 0.85, 0.45] }
        }
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background: `radial-gradient(ellipse 70% 55% at 30% 80%, ${mistColor}, transparent 75%), radial-gradient(ellipse 65% 50% at 75% 85%, ${mistColor}, transparent 75%)`,
        }}
        className="absolute -inset-x-[12%] bottom-0 h-full will-change-transform"
      />
    </div>
  );
}
