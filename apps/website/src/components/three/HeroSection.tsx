"use client";

import { ArrowRight, CloudRain, Compass, Sun } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, type ReactNode, useEffect, useState } from "react";
import type { WeatherMode } from "@/components/three/HeroMountainScene";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

const HeroMountainScene = dynamic(
  () => import("@/components/three/HeroMountainScene"),
  {
    ssr: false,
    loading: () => null,
  }
);

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export function HeroSection() {
  const prefersReduced = useReducedMotion();
  const [enable3D, setEnable3D] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [weatherMode, setWeatherMode] = useState<WeatherMode>("auto");
  const [isMonsoonActive, setIsMonsoonActive] = useState(false);

  useEffect(() => {
    const updateViewport = () => {
      setIsCompactViewport(window.innerWidth < 768);
    };
    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    if (prefersReduced) return;

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (gl) {
        const timer = window.setTimeout(() => setEnable3D(true), 80);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Silent fallback to static hero
    }
  }, [prefersReduced]);

  return (
    <section
      aria-label="Karwaan Escapes Introduction"
      className="relative flex min-h-[100svh] w-full items-end overflow-hidden bg-charcoal pb-10 pt-24 sm:pb-14 sm:pt-28 lg:pb-16 lg:pt-32"
    >
      {/* Immediate static high-resolution landscape fallback */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <Image
          src="/images/demo/hero-sahyadri.jpg"
          alt="Misty Sahyadri mountain ridgelines at dawn — editorial preview visual"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_38%] opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/45 to-forest/55"
        />
      </div>

      {/* Asynchronous procedural 3D Sahyadri trekking world */}
      {enable3D && !prefersReduced && (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-auto absolute inset-0 z-10 h-full w-full transition-opacity duration-1000",
            sceneReady ? "opacity-100" : "opacity-0"
          )}
        >
          <WebGLErrorBoundary>
            <HeroMountainScene
              weatherMode={weatherMode}
              isCompactViewport={isCompactViewport}
              onReady={() => setSceneReady(true)}
              onRainLevelChange={setIsMonsoonActive}
            />
          </WebGLErrorBoundary>
        </div>
      )}

      {/* Targeted bottom-left gradient scrim so mountains & sky remain unobstructed */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-charcoal/95 via-charcoal/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-full max-w-4xl bg-gradient-to-r from-charcoal/70 via-charcoal/25 to-transparent"
      />

      {/* Foreground editorial content */}
      <Container className="relative z-30">
        <div className="max-w-2xl lg:max-w-4xl">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mb-4 inline-flex items-center gap-2.5 border border-stone/25 bg-charcoal/75 px-3.5 py-1.5 backdrop-blur-sm sm:mb-5"
          >
            <Compass className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.2em] text-ivory/90 uppercase sm:text-[11px]">
              Sahyadri Treks • Wilderness • Konkan Coast
            </span>
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.75,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="font-display text-[clamp(2.45rem,5.2vw,5rem)] font-medium leading-[1.03] tracking-tight text-ivory"
          >
            {siteConfig.tagline}
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-ivory/85 sm:mt-5 sm:text-base lg:text-lg"
          >
            {siteConfig.subTagline}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center"
          >
            <ButtonLink href="/trips" variant="gold">
              Explore Experiences
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/enquiry" variant="outline-light">
              Plan Your Escape
            </ButtonLink>
          </motion.div>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-4 border-t border-stone/20 pt-4 text-xs text-stone/85 sm:mt-10 sm:flex-row sm:items-center">
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase sm:text-[11px]">
            Demo Showcase — Previewing Brand &amp; Experience Architecture
          </span>

          {enable3D && !prefersReduced && (
            <div
              role="group"
              aria-label="Sahyadri 3D atmosphere controls"
              className="flex flex-wrap items-center gap-1.5 sm:gap-2"
            >
              <span className="mr-1 hidden font-mono text-[10px] tracking-[0.16em] text-stone/75 uppercase sm:inline">
                {isMonsoonActive ? "Monsoon Mist" : "Dawn Ridge"}
              </span>
              {(
                [
                  { id: "auto", label: "Auto", icon: null },
                  { id: "dawn", label: "Dawn", icon: Sun },
                  { id: "monsoon", label: "Monsoon", icon: CloudRain },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                const active = weatherMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setWeatherMode(option.id)}
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center gap-1.5 whitespace-nowrap border px-2.5 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors",
                      active
                        ? "border-gold bg-gold text-charcoal"
                        : "border-stone/25 bg-charcoal/70 text-ivory/85 hover:border-gold/60 hover:text-gold"
                    )}
                  >
                    {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
