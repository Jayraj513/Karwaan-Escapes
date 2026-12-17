"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CloudsAndMist } from "@/components/three/CloudsAndMist";
import { MonsoonRain } from "@/components/three/MonsoonRain";
import { MountainRanges } from "@/components/three/MountainRanges";
import { SunriseSky } from "@/components/three/SunriseSky";
import { TrekkingGroup } from "@/components/three/TrekkingGroup";

export type WeatherMode = "auto" | "dawn" | "monsoon";

interface SceneRigProps {
  weatherMode: WeatherMode;
  onRainLevelChange?: (isMonsoon: boolean) => void;
}

function SceneController({ weatherMode, onRainLevelChange }: SceneRigProps) {
  const rainRef = useRef(0.15);
  const pointerRef = useRef({ x: 0, y: 0 });
  const fogRef = useRef<THREE.FogExp2>(null);
  const lastReportedMonsoon = useRef(false);

  const dawnFogColor = useMemo(() => new THREE.Color("#16261e"), []);
  const monsoonFogColor = useMemo(() => new THREE.Color("#1d2825"), []);
  const lookTarget = useMemo(() => new THREE.Vector3(0.4, 0.3, -10.5), []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  useFrame(({ camera, clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // Smooth atmospheric weather cycle or direct user mode
    let targetRain = 0;
    if (weatherMode === "monsoon") {
      targetRain = 1;
    } else if (weatherMode === "dawn") {
      targetRain = 0;
    } else {
      // Smoothly breathe between golden dawn (0) and monsoon shower (1)
      const cycle = Math.sin(t * 0.24 - 0.8);
      targetRain = THREE.MathUtils.smoothstep(cycle, 0.05, 0.65);
    }

    rainRef.current = THREE.MathUtils.lerp(rainRef.current, targetRain, dt * 1.4);

    const isMonsoonNow = rainRef.current > 0.5;
    if (isMonsoonNow !== lastReportedMonsoon.current) {
      lastReportedMonsoon.current = isMonsoonNow;
      onRainLevelChange?.(isMonsoonNow);
    }

    // Dynamic atmospheric fog blending
    if (fogRef.current) {
      fogRef.current.color
        .copy(dawnFogColor)
        .lerp(monsoonFogColor, rainRef.current);
      fogRef.current.density = THREE.MathUtils.lerp(0.022, 0.036, rainRef.current);
    }

    // Gentle camera motion + subtle pointer parallax without distracting from CTA
    const driftX = Math.sin(t * 0.16) * 0.35;
    const driftY = Math.cos(t * 0.12) * 0.12;
    const desiredX = driftX + pointerRef.current.x * 1.15;
    const desiredY = 1.85 + driftY + pointerRef.current.y * 0.45;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, 0.04);
    camera.lookAt(lookTarget);
  });

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={["#16261e", 0.022]} />
      <SunriseSky rainRef={rainRef} />
      <MountainRanges />
      <CloudsAndMist rainRef={rainRef} />
      <TrekkingGroup />
      <MonsoonRain rainRef={rainRef} />
    </>
  );
}

interface HeroMountainSceneProps {
  weatherMode: WeatherMode;
  isCompactViewport?: boolean;
  onReady?: () => void;
  onRainLevelChange?: (isMonsoon: boolean) => void;
}

export default function HeroMountainScene({
  weatherMode,
  isCompactViewport = false,
  onReady,
  onRainLevelChange,
}: HeroMountainSceneProps) {
  return (
    <Canvas
      dpr={isCompactViewport ? [1, 1.2] : [1, 1.5]}
      camera={{ position: [0, 1.85, 7.6], fov: 46, near: 0.1, far: 130 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={() => onReady?.()}
      className="h-full w-full"
    >
      <SceneController
        weatherMode={weatherMode}
        onRainLevelChange={onRainLevelChange}
      />
    </Canvas>
  );
}
