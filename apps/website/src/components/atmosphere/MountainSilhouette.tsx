"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface MountainSilhouetteProps {
  tone?: "dark" | "light";
  variant?: "ridge" | "coastal" | "valley";
  className?: string;
}

export function MountainSilhouette({
  tone = "dark",
  variant = "ridge",
  className,
}: MountainSilhouetteProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const yBack = useTransform(scrollYProgress, [0, 1], [-14, 18]);
  const yFront = useTransform(scrollYProgress, [0, 1], [10, -16]);

  const backFill =
    tone === "light" ? "rgba(20, 37, 29, 0.045)" : "rgba(28, 51, 40, 0.42)";
  const frontFill =
    tone === "light" ? "rgba(20, 37, 29, 0.08)" : "rgba(17, 21, 19, 0.72)";

  const paths =
    variant === "coastal"
      ? {
          back: "M0,130 C190,85 360,110 560,78 C770,44 960,105 1180,82 C1310,68 1390,84 1440,92 L1440,180 L0,180 Z",
          front:
            "M0,152 C240,122 420,148 680,124 C910,104 1140,142 1440,118 L1440,180 L0,180 Z",
        }
      : variant === "valley"
        ? {
            back: "M0,95 L180,58 L350,86 L540,42 L740,84 L960,52 L1190,78 L1440,48 L1440,180 L0,180 Z",
            front:
              "M0,140 L260,96 L480,132 L760,92 L1020,128 L1280,98 L1440,122 L1440,180 L0,180 Z",
          }
        : {
            back: "M0,110 L170,64 L310,72 L470,34 L630,68 L820,44 L1030,82 L1240,38 L1440,74 L1440,180 L0,180 Z",
            front:
              "M0,144 L220,106 L410,136 L660,86 L890,126 L1120,96 L1320,128 L1440,112 L1440,180 L0,180 Z",
          };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-36 overflow-hidden sm:h-44",
        className
      )}
    >
      <motion.svg
        style={prefersReduced ? undefined : { y: yBack }}
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-full w-full will-change-transform"
      >
        <path d={paths.back} fill={backFill} />
      </motion.svg>
      <motion.svg
        style={prefersReduced ? undefined : { y: yFront }}
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-full w-full will-change-transform"
      >
        <path d={paths.front} fill={frontFill} />
      </motion.svg>
    </div>
  );
}
