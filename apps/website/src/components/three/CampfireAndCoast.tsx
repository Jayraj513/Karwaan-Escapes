"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

interface CampfireAndCoastProps {
  scrollRef: { current: number };
  rainRef: { current: number };
  isCompactViewport: boolean;
}

export function CampfireAndCoast({
  scrollRef,
  rainRef,
  isCompactViewport,
}: CampfireAndCoastProps) {
  const campGroupRef = useRef<THREE.Group>(null);
  const lanternLightRef = useRef<THREE.PointLight>(null);
  const flameRef = useRef<THREE.Mesh>(null);
  const seaRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const starCount = isCompactViewport ? 90 : 200;

  const starPositions = useMemo(() => {
    const arr = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const s1 = Math.sin(i * 19.13) * 43758.54;
      const s2 = Math.sin(i * 73.71) * 29432.12;
      const s3 = Math.sin(i * 41.39) * 18293.77;
      arr[i * 3] = ((s1 - Math.floor(s1)) - 0.5) * 70;
      arr[i * 3 + 1] = 4.5 + (s2 - Math.floor(s2)) * 22;
      arr[i * 3 + 2] = -25 - (s3 - Math.floor(s3)) * 35;
    }
    return arr;
  }, [starCount]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const s = scrollRef.current;
    const rain = rainRef.current;

    // Campfire & expedition tents appear warmly around Upcoming Trips -> About (s ~ 0.22 to 0.88)
    const campPresence =
      THREE.MathUtils.smoothstep(s, 0.16, 0.34) *
      (1 - THREE.MathUtils.smoothstep(s, 0.84, 0.98) * 0.45);

    if (campGroupRef.current) {
      campGroupRef.current.visible = campPresence > 0.02;
      campGroupRef.current.position.y = THREE.MathUtils.lerp(
        -2.2,
        -1.38,
        campPresence
      );
    }

    const flicker = 0.85 + Math.sin(t * 9.5) * 0.15 + Math.cos(t * 14.2) * 0.08;

    if (lanternLightRef.current) {
      lanternLightRef.current.intensity = campPresence * 2.8 * flicker;
    }

    if (flameRef.current) {
      const scale = 0.8 + flicker * 0.28;
      flameRef.current.scale.set(scale, scale * 1.3, scale);
    }

    // Konkan sea horizon shimmer rises around Destination Story & Final Coastal Sunrise (s > 0.42)
    const coastPresence = Math.max(
      THREE.MathUtils.smoothstep(s, 0.42, 0.62) *
        (1 - THREE.MathUtils.smoothstep(s, 0.72, 0.85) * 0.35),
      THREE.MathUtils.smoothstep(s, 0.8, 0.98)
    );

    if (seaRef.current) {
      seaRef.current.visible = coastPresence > 0.02;
      const mat = seaRef.current.material as THREE.MeshStandardMaterial;
      mat.opacity = coastPresence * 0.75;
      seaRef.current.position.y = -2.35 + coastPresence * 0.35;
    }

    // Stars appear at dusk/campfire chapters (s ~ 0.55 to 0.88) when rain clears
    const starPresence =
      THREE.MathUtils.smoothstep(s, 0.55, 0.72) *
      (1 - THREE.MathUtils.smoothstep(s, 0.86, 0.98)) *
      (1 - rain * 0.85);

    if (starsRef.current) {
      starsRef.current.visible = starPresence > 0.03;
      const mat = starsRef.current.material as THREE.PointsMaterial;
      mat.opacity = starPresence * 0.85;
      starsRef.current.rotation.z = t * 0.004;
    }
  });

  return (
    <>
      {/* Starry sky points for dusk & campfire stages */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[starPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f4f1e8"
          size={0.13}
          transparent
          opacity={0}
          fog={false}
          sizeAttenuation
        />
      </points>

      {/* Forest camp clearing: two A-frame expedition tents + warm campfire lantern */}
      <group ref={campGroupRef} position={[-2.6, -1.45, -5.2]}>
        {/* Main canvas tent */}
        <mesh position={[-0.7, 0.25, 0]} rotation={[0, 0.35, 0]}>
          <coneGeometry args={[0.52, 0.62, 4]} />
          <meshStandardMaterial color="#3b4d3e" roughness={0.85} />
        </mesh>
        {/* Secondary tent */}
        <mesh position={[0.95, 0.2, -0.55]} rotation={[0, -0.45, 0]}>
          <coneGeometry args={[0.42, 0.52, 4]} />
          <meshStandardMaterial color="#2a3a2f" roughness={0.88} />
        </mesh>
        {/* Campfire ember / lantern core */}
        <mesh ref={flameRef} position={[0.15, 0.14, 0.3]}>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshBasicMaterial color="#ffb84d" />
        </mesh>
        <pointLight
          ref={lanternLightRef}
          position={[0.15, 0.45, 0.35]}
          color="#ffaa3b"
          intensity={0}
          distance={6.5}
          decay={1.8}
        />
      </group>

      {/* Konkan Arabian Sea horizon shimmer */}
      <mesh
        ref={seaRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[8.5, -2.1, -18]}
      >
        <planeGeometry args={[54, 24, 1, 1]} />
        <meshStandardMaterial
          color="#17383a"
          roughness={0.28}
          metalness={0.62}
          transparent
          opacity={0}
        />
      </mesh>
    </>
  );
}
