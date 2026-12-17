"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import Image from "next/image";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface ParallaxImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  offset?: number;
  hoverZoom?: boolean;
  imageClassName?: string;
  className?: string;
}

export function ParallaxImage({
  src,
  alt,
  sizes,
  priority = false,
  offset = 32,
  hoverZoom = false,
  imageClassName,
  className,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {prefersReduced ? (
        <div className="relative h-full w-full">
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className={cn(
              "object-cover object-center",
              hoverZoom && "transition-transform duration-700 ease-out group-hover:scale-105",
              imageClassName
            )}
          />
        </div>
      ) : (
        <motion.div
          style={{ y }}
          className="relative -mt-[6%] h-[112%] w-full will-change-transform"
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes={sizes}
            className={cn(
              "object-cover object-center",
              hoverZoom && "transition-transform duration-700 ease-out group-hover:scale-105",
              imageClassName
            )}
          />
        </motion.div>
      )}
    </div>
  );
}
