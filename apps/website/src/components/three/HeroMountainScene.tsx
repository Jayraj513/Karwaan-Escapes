"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { CampfireAndCoast } from "@/components/three/CampfireAndCoast";
import { CloudsAndMist } from "@/components/three/CloudsAndMist";
import { MonsoonRain } from "@/components/three/MonsoonRain";
import { MountainRanges } from "@/components/three/MountainRanges";
import { SunriseSky } from "@/components/three/SunriseSky";
import { TrekkingGroup } from "@/components/three/TrekkingGroup";
import type { WeatherOverride } from "@/components/three/AtmosphereContext";

interface SceneRigProps {
  weatherOverride: WeatherOverride;
  ambientMode: boolean;
  isCompactViewport: boolean;
  isPortrait: boolean;
  onRainLabelChange?: (label: string) => void;
}

function getWeatherStateForScroll(s: number) {
  // Smooth scroll-driven journey across chapters:
  // 0.00 - 0.22: Golden Dawn Ridge
  // 0.22 - 0.48: Forest Dusk & Camp Lanterns
  // 0.48 - 0.76: Monsoon Rain & Rolling Clouds
  // 0.76 - 0.88: Campfire Under Stars
  // 0.88 - 1.00: Coastal Sunrise Finale
  const monsoonIn = THREE.MathUtils.smoothstep(s, 0.42, 0.56);
  const monsoonOut = 1 - THREE.MathUtils.smoothstep(s, 0.7, 0.82);
  const targetRain = monsoonIn * monsoonOut;

  let label = "Dawn Ridge";
  if (targetRain > 0.45) {
    label = "Monsoon Shower";
  } else if (s > 0.86) {
    label = "Coastal Sunrise";
  } else if (s > 0.72) {
    label = "Starry Campfire";
  } else if (s > 0.2) {
    label = "Dusk Forest Trail";
  }

  return { targetRain, label };
}

function SceneController({
  weatherOverride,
  ambientMode,
  isCompactViewport,
  isPortrait,
  onRainLabelChange,
}: SceneRigProps) {
  const rainRef = useRef(0);
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const fogRef = useRef<THREE.FogExp2>(null);
  const lastLabelRef = useRef("Dawn Ridge");

  const dawnFogColor = useMemo(() => new THREE.Color("#16261e"), []);
  const duskFogColor = useMemo(() => new THREE.Color("#121b18"), []);
  const monsoonFogColor = useMemo(() => new THREE.Color("#1d2825"), []);
  const workingFogColor = useMemo(() => new THREE.Color(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(0.4, 0.3, -10.5), []);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const raw = window.scrollY / maxScroll;
      scrollRef.current = THREE.MathUtils.clamp(raw, 0, 1);
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    if (isCompactViewport) return;
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [isCompactViewport]);

  useFrame(({ camera, clock }, delta) => {
    const t = clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const s = ambientMode ? scrollRef.current * 0.5 : scrollRef.current;

    let targetRain = 0;
    let nextLabel = "Dawn Ridge";

    if (weatherOverride === "monsoon") {
      targetRain = 1;
      nextLabel = "Monsoon Shower";
    } else if (weatherOverride === "dawn") {
      targetRain = 0;
      nextLabel = "Dawn Ridge";
    } else {
      const state = getWeatherStateForScroll(s);
      targetRain = state.targetRain;
      nextLabel = state.label;
    }

    rainRef.current = THREE.MathUtils.lerp(rainRef.current, targetRain, dt * 2.2);

    if (nextLabel !== lastLabelRef.current) {
      lastLabelRef.current = nextLabel;
      onRainLabelChange?.(nextLabel);
    }

    // Dynamic atmospheric fog blending across dawn -> dusk -> monsoon
    const duskMix = THREE.MathUtils.smoothstep(s, 0.2, 0.5);
    if (fogRef.current) {
      workingFogColor.copy(dawnFogColor).lerp(duskFogColor, duskMix);
      workingFogColor.lerp(monsoonFogColor, rainRef.current);
      fogRef.current.color.copy(workingFogColor);
      fogRef.current.density = THREE.MathUtils.lerp(
        0.02 + duskMix * 0.005,
        0.036,
        rainRef.current
      );
    }

    // Scroll-driven camera journey along the trail -> valley camp -> coast overlook
    const baseZ = isPortrait ? 9.4 : 7.6;
    const baseX = isPortrait ? -0.45 : 0;
    const scrollCamX = THREE.MathUtils.lerp(baseX, baseX + 2.8, s);
    const scrollCamY =
      1.9 -
      THREE.MathUtils.smoothstep(s, 0.12, 0.45) * 0.55 +
      THREE.MathUtils.smoothstep(s, 0.65, 1.0) * 0.4;
    const scrollCamZ =
      baseZ -
      THREE.MathUtils.smoothstep(s, 0.1, 0.55) * 2.3 +
      THREE.MathUtils.smoothstep(s, 0.68, 1.0) * 1.1;

    const driftX = Math.sin(t * 0.16) * 0.28;
    const driftY = Math.cos(t * 0.12) * 0.1;
    const desiredX = scrollCamX + driftX + pointerRef.current.x * 0.95;
    const desiredY = scrollCamY + driftY + pointerRef.current.y * 0.35;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      scrollCamZ,
      0.06
    );

    const lookX = THREE.MathUtils.lerp(0.4, 3.6, s);
    const lookY = THREE.MathUtils.lerp(0.3, -0.35, THREE.MathUtils.smoothstep(s, 0.2, 0.65)) + THREE.MathUtils.smoothstep(s, 0.78, 1.0) * 0.55;
    lookTarget.set(lookX, lookY, -10.5);
    camera.lookAt(lookTarget);
  });

  return (
    <>
      <fogExp2 ref={fogRef} attach="fog" args={["#16261e", 0.021]} />
      <SunriseSky rainRef={rainRef} scrollRef={scrollRef} />
      <MountainRanges />
      <CampfireAndCoast
        scrollRef={scrollRef}
        rainRef={rainRef}
        isCompactViewport={isCompactViewport}
      />
      <CloudsAndMist
        rainRef={rainRef}
        isCompactViewport={isCompactViewport}
      />
      <TrekkingGroup />
      <MonsoonRain
        rainRef={rainRef}
        isCompactViewport={isCompactViewport}
      />
    </>
  );
}

interface HeroMountainSceneProps {
  weatherOverride: WeatherOverride;
  ambientMode?: boolean;
  isCompactViewport?: boolean;
  isPortrait?: boolean;
  paused?: boolean;
  onReady?: () => void;
  onRainLabelChange?: (label: string) => void;
}

export default function HeroMountainScene({
  weatherOverride,
  ambientMode = false,
  isCompactViewport = false,
  isPortrait = false,
  paused = false,
  onReady,
  onRainLabelChange,
}: HeroMountainSceneProps) {
  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      dpr={isCompactViewport ? [1, 1.2] : [1, 1.5]}
      camera={{
        position: [isPortrait ? -0.45 : 0, 1.9, isPortrait ? 9.4 : 7.6],
        fov: isPortrait ? 58 : 46,
        near: 0.1,
        far: 130,
      }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={() => onReady?.()}
      className="h-full w-full"
    >
      <SceneController
        weatherOverride={weatherOverride}
        ambientMode={ambientMode}
        isCompactViewport={isCompactViewport}
        isPortrait={isPortrait}
        onRainLabelChange={onRainLabelChange}
      />
    </Canvas>
  );
}
