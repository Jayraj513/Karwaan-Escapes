"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface AtmosphericParticlesProps {
  count?: number;
  tone?: "dark" | "light";
  className?: string;
}

export function AtmosphericParticles({
  count = 14,
  tone = "dark",
  className,
}: AtmosphericParticlesProps) {
  const prefersReduced = useReducedMotion();

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const s1 = Math.sin(i * 17.31 + 0.5) * 43758.5453;
      const s2 = Math.sin(i * 63.71 + 1.8) * 19384.2219;
      const s3 = Math.sin(i * 31.19 + 2.9) * 29831.7712;
      const f1 = s1 - Math.floor(s1);
      const f2 = s2 - Math.floor(s2);
      const f3 = s3 - Math.floor(s3);
      return {
        id: i,
        left: `${(f1 * 92 + 4).toFixed(1)}%`,
        top: `${(f2 * 82 + 8).toFixed(1)}%`,
        size: 2 + Math.round(f3 * 2),
        duration: 8 + Math.round(f1 * 6),
        delay: Number((f2 * 3).toFixed(2)),
      };
    });
  }, [count]);

  if (prefersReduced) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {particles.map((p) => (
        <motion.span
          key={p.id}
          animate={{
            y: [-10, -28, -10],
            x: [0, 8, -5, 0],
            opacity: [0.15, 0.55, 0.15],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
          }}
          className={cn(
            "absolute rounded-full",
            tone === "light" ? "bg-gold-muted/40" : "bg-gold/55"
          )}
        />
      ))}
    </div>
  );
}
