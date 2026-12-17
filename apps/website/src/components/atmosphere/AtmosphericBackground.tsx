"use client";

import { AtmosphericParticles } from "@/components/atmosphere/AtmosphericParticles";
import { CloudLayer } from "@/components/atmosphere/CloudLayer";
import { MistLayer } from "@/components/atmosphere/MistLayer";
import { MountainSilhouette } from "@/components/atmosphere/MountainSilhouette";
import { RainEffect } from "@/components/atmosphere/RainEffect";
import { cn } from "@/lib/utils";

export type AtmosphereVariant =
  | "ridge-mist"
  | "alpine-clouds"
  | "coastal-dusk"
  | "canopy-calm"
  | "editorial-quiet";

interface AtmosphericBackgroundProps {
  variant?: AtmosphereVariant;
  tone?: "dark" | "light";
  className?: string;
}

export function AtmosphericBackground({
  variant = "ridge-mist",
  tone = "dark",
  className,
}: AtmosphericBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      {/* Subtle golden horizon aura */}
      <div
        className={cn(
          "absolute -top-24 right-[10%] h-72 w-72 rounded-full blur-[110px]",
          tone === "light" ? "bg-gold/12" : "bg-gold/10"
        )}
      />

      {(variant === "ridge-mist" ||
        variant === "alpine-clouds" ||
        variant === "coastal-dusk") && (
        <CloudLayer
          tone={tone}
          intensity={variant === "alpine-clouds" ? "medium" : "subtle"}
        />
      )}

      {(variant === "ridge-mist" ||
        variant === "editorial-quiet" ||
        variant === "canopy-calm") && <MistLayer tone={tone} />}

      {variant === "ridge-mist" && (
        <>
          <MountainSilhouette tone={tone} variant="ridge" />
          <RainEffect count={16} className="opacity-65" />
        </>
      )}

      {variant === "alpine-clouds" && (
        <>
          <MountainSilhouette tone={tone} variant="valley" />
          <AtmosphericParticles count={12} tone={tone} />
        </>
      )}

      {variant === "coastal-dusk" && (
        <>
          <MountainSilhouette tone={tone} variant="coastal" />
          <AtmosphericParticles count={14} tone={tone} />
        </>
      )}

      {variant === "canopy-calm" && (
        <AtmosphericParticles count={8} tone={tone} />
      )}
    </div>
  );
}
