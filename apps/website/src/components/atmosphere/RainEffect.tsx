"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface RainEffectProps {
  count?: number;
  className?: string;
}

export function RainEffect({ count = 22, className }: RainEffectProps) {
  const prefersReduced = useReducedMotion();

  const drops = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const s1 = Math.sin(i * 19.37 + 1.2) * 43758.54;
      const s2 = Math.sin(i * 47.91 + 0.7) * 23421.63;
      const s3 = Math.sin(i * 83.17 + 2.4) * 19412.11;
      const x = ((s1 - Math.floor(s1)) * 100).toFixed(2);
      const delay = ((s2 - Math.floor(s2)) * 2.2).toFixed(2);
      const duration = (1.35 + (s3 - Math.floor(s3)) * 0.9).toFixed(2);
      const height = 28 + Math.round((s1 - Math.floor(s1)) * 28);
      return {
        id: i,
        left: `${x}%`,
        delay: Number(delay),
        duration: Number(duration),
        height,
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
      {drops.map((drop) => (
        <motion.span
          key={drop.id}
          initial={{ y: "-12vh", opacity: 0 }}
          animate={{ y: "110vh", opacity: [0, 0.28, 0.28, 0] }}
          transition={{
            duration: drop.duration,
            delay: drop.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{
            left: drop.left,
            height: `${drop.height}px`,
            transform: "rotate(10deg)",
          }}
          className="absolute top-0 w-px bg-gradient-to-b from-transparent via-ivory/30 to-transparent"
        />
      ))}
    </div>
  );
}
