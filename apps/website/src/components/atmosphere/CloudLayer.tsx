"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

interface CloudLayerProps {
  tone?: "dark" | "light";
  intensity?: "subtle" | "medium";
  className?: string;
}

export function CloudLayer({
  tone = "dark",
  intensity = "subtle",
  className,
}: CloudLayerProps) {
  const prefersReduced = useReducedMotion();
  const isLight = tone === "light";
  const opacityScale = intensity === "medium" ? 1 : 0.65;

  const cloudFill = isLight
    ? "rgba(20, 37, 29, 0.05)"
    : "rgba(244, 241, 232, 0.075)";
  const cloudWarm = isLight
    ? "rgba(184, 152, 35, 0.06)"
    : "rgba(231, 201, 67, 0.065)";

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: ["-8%", "6%", "-8%"], y: ["0%", "-2%", "0%"] }
        }
        transition={{ duration: 36, repeat: Infinity, ease: "easeInOut" }}
        style={{
          opacity: opacityScale,
          background: `radial-gradient(ellipse 46% 32% at 22% 28%, ${cloudFill}, transparent 72%), radial-gradient(ellipse 38% 28% at 72% 24%, ${cloudWarm}, transparent 72%)`,
        }}
        className="absolute -inset-x-[15%] top-0 h-full will-change-transform"
      />
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : { x: ["7%", "-7%", "7%"], y: ["0%", "2%", "0%"] }
        }
        transition={{ duration: 48, repeat: Infinity, ease: "easeInOut" }}
        style={{
          opacity: opacityScale,
          background: `radial-gradient(ellipse 44% 30% at 52% 46%, ${cloudFill}, transparent 74%), radial-gradient(ellipse 32% 24% at 86% 36%, ${cloudFill}, transparent 72%)`,
        }}
        className="absolute -inset-x-[15%] top-0 h-full will-change-transform"
      />
    </div>
  );
}
