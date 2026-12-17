"use client";

import { useReducedMotion } from "motion/react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Component, type ReactNode, useEffect, useState } from "react";
import { useAtmosphere } from "@/components/three/AtmosphereContext";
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

export function GlobalMountainBackdrop() {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const { weatherOverride, setActiveLabel } = useAtmosphere();

  const [enable3D, setEnable3D] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [isCompactViewport, setIsCompactViewport] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);

  const isHome = pathname === "/";

  useEffect(() => {
    const updateSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsCompactViewport(w < 768);
      setIsPortrait(h > w && w < 900);
    };
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      setIsTabHidden(document.visibilityState === "hidden");
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (prefersReduced) return;

    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (gl) {
        const timer = window.setTimeout(() => setEnable3D(true), 60);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Static image fallback stays active
    }
  }, [prefersReduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-charcoal"
    >
      {/* Static landscape fallback for SSR, reduced motion, or non-WebGL */}
      <Image
        src="/images/demo/hero-sahyadri.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className={cn(
          "object-cover object-[50%_38%] transition-opacity duration-1000",
          sceneReady && enable3D && !prefersReduced
            ? "opacity-15"
            : "opacity-45"
        )}
      />

      {/* Single fixed full-page 3D Sahyadri journey canvas */}
      {enable3D && !prefersReduced && (
        <div
          className={cn(
            "absolute inset-0 h-full w-full transition-opacity duration-1000",
            sceneReady
              ? isHome
                ? "opacity-100"
                : "opacity-70"
              : "opacity-0"
          )}
        >
          <WebGLErrorBoundary>
            <HeroMountainScene
              weatherOverride={weatherOverride}
              ambientMode={!isHome}
              isCompactViewport={isCompactViewport}
              isPortrait={isPortrait}
              paused={isTabHidden}
              onReady={() => setSceneReady(true)}
              onRainLabelChange={setActiveLabel}
            />
          </WebGLErrorBoundary>
        </div>
      )}

      {/* Subtle atmospheric readability veil so content remains legible everywhere */}
      <div
        className={cn(
          "absolute inset-0 transition-colors duration-500",
          isHome
            ? "bg-gradient-to-b from-charcoal/15 via-charcoal/35 to-charcoal/65"
            : "bg-charcoal/55"
        )}
      />
    </div>
  );
}
