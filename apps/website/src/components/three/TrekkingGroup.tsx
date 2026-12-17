"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { getTrailPoint } from "@/components/three/terrainMath";

interface TrekkerProps {
  initialProgress: number;
  speed: number;
  jacketColor: string;
  hasHeadlamp?: boolean;
}

function TrekkerFigure({
  initialProgress,
  speed,
  jacketColor,
  hasHeadlamp = false,
}: TrekkerProps) {
  const rootRef = useRef<THREE.Group>(null);
  const legLRef = useRef<THREE.Group>(null);
  const legRRef = useRef<THREE.Group>(null);
  const armLRef = useRef<THREE.Group>(null);
  const armRRef = useRef<THREE.Group>(null);

  const progressRef = useRef(initialProgress);
  const posA = useMemo(() => new THREE.Vector3(), []);
  const posB = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    if (!rootRef.current) return;
    const dt = Math.min(delta, 0.05);

    progressRef.current = (progressRef.current + speed * dt) % 1;
    const t = progressRef.current;

    getTrailPoint(t, posA);
    getTrailPoint((t + 0.004) % 1, posB);

    // Subtle vertical stride bob
    const stride = clock.getElapsedTime() * 6.5 + initialProgress * 12;
    const bob = Math.abs(Math.sin(stride)) * 0.035;

    rootRef.current.position.set(posA.x, posA.y + 0.04 + bob, posA.z);

    // Orient hiker smoothly along the winding trail tangent
    const dx = posB.x - posA.x;
    const dz = posB.z - posA.z;
    rootRef.current.rotation.y = Math.atan2(dx, dz);

    // Natural alternating leg & arm swing
    const swing = Math.sin(stride) * 0.55;
    if (legLRef.current) legLRef.current.rotation.x = swing;
    if (legRRef.current) legRRef.current.rotation.x = -swing;
    if (armLRef.current) armLRef.current.rotation.x = -swing * 0.65;
    if (armRRef.current) armRRef.current.rotation.x = swing * 0.65;
  });

  return (
    <group ref={rootRef} scale={0.62}>
      {/* Left & Right Legs */}
      <group ref={legLRef} position={[-0.08, 0.36, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.045, 0.24, 4, 8]} />
          <meshStandardMaterial color="#1e2420" roughness={0.9} />
        </mesh>
      </group>
      <group ref={legRRef} position={[0.08, 0.36, 0]}>
        <mesh position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.045, 0.24, 4, 8]} />
          <meshStandardMaterial color="#1e2420" roughness={0.9} />
        </mesh>
      </group>

      {/* Torso / Trekking Jacket */}
      <mesh position={[0, 0.58, 0]}>
        <capsuleGeometry args={[0.12, 0.24, 4, 10]} />
        <meshStandardMaterial color={jacketColor} roughness={0.7} />
      </mesh>

      {/* Expedition Backpack */}
      <mesh position={[0, 0.61, -0.15]}>
        <boxGeometry args={[0.22, 0.32, 0.14]} />
        <meshStandardMaterial color="#2a3d32" roughness={0.85} />
      </mesh>

      {/* Arms + Trekking Pole */}
      <group ref={armLRef} position={[-0.16, 0.72, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.036, 0.2, 4, 8]} />
          <meshStandardMaterial color={jacketColor} roughness={0.75} />
        </mesh>
      </group>
      <group ref={armRRef} position={[0.16, 0.72, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.036, 0.2, 4, 8]} />
          <meshStandardMaterial color={jacketColor} roughness={0.75} />
        </mesh>
        {/* Trekking pole */}
        <mesh position={[0.03, -0.34, 0.14]} rotation={[0.22, 0, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 0.68, 6]} />
          <meshStandardMaterial color="#b9b5a8" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>

      {/* Head & Cap */}
      <mesh position={[0, 0.9, 0]}>
        <sphereGeometry args={[0.095, 10, 10]} />
        <meshStandardMaterial color="#d4b996" roughness={0.8} />
      </mesh>

      {/* Warm golden headlamp accent on lead trekker */}
      {hasHeadlamp && (
        <>
          <mesh position={[0, 0.92, 0.095]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshBasicMaterial color="#e7c943" />
          </mesh>
          <pointLight
            position={[0, 0.95, 0.2]}
            color="#e7c943"
            intensity={0.9}
            distance={2.6}
          />
        </>
      )}
    </group>
  );
}

export function TrekkingGroup() {
  return (
    <group>
      <TrekkerFigure
        initialProgress={0.46}
        speed={0.011}
        jacketColor="#e7c943"
        hasHeadlamp
      />
      <TrekkerFigure
        initialProgress={0.415}
        speed={0.011}
        jacketColor="#d9d2bf"
      />
      <TrekkerFigure
        initialProgress={0.37}
        speed={0.011}
        jacketColor="#a94f35"
      />
    </group>
  );
}
