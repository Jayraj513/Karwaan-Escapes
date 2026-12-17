"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import {
  getDistantRangeHeight,
  getMidgroundHeight,
  getTrailPoint,
} from "@/components/three/terrainMath";

function buildMidgroundGeometry() {
  const width = 42;
  const depth = 24;
  const segX = 110;
  const segZ = 64;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cValley = new THREE.Color("#111b16");
  const cForest = new THREE.Color("#1f3b2c");
  const cRidge = new THREE.Color("#36503f");
  const cBasalt = new THREE.Color("#565c53");
  const cTrail = new THREE.Color("#8a7b54");
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    // Offset z into [-22, +2]
    const z = pos.getZ(i) - 10;
    pos.setZ(i, z);

    const y = getMidgroundHeight(x, z);
    pos.setY(i, y);

    const hNorm = THREE.MathUtils.clamp((y + 2.5) / 5.2, 0, 1);
    temp.copy(cValley).lerp(cForest, THREE.MathUtils.smoothstep(hNorm, 0.08, 0.45));
    temp.lerp(cRidge, THREE.MathUtils.smoothstep(hNorm, 0.42, 0.78));
    temp.lerp(cBasalt, THREE.MathUtils.smoothstep(hNorm, 0.75, 1.0));

    // Blend subtle warm worn earth tint along the trekking trail line
    const trailZ = -10.2 + Math.sin(x * 0.16) * 2.1;
    const distToTrail = Math.abs(z - trailZ);
    if (distToTrail < 0.75 && x > -12 && x < 13) {
      temp.lerp(cTrail, (1 - distToTrail / 0.75) * 0.55);
    }

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildDistantGeometry() {
  const width = 84;
  const depth = 26;
  const segX = 120;
  const segZ = 40;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cBase = new THREE.Color("#14221b");
  const cMid = new THREE.Color("#23382d");
  const cGoldRim = new THREE.Color("#6e653d");
  const temp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) - 30;
    pos.setZ(i, z);

    const y = getDistantRangeHeight(x, z);
    pos.setY(i, y);

    const hNorm = THREE.MathUtils.clamp((y + 4.0) / 9.5, 0, 1);
    temp.copy(cBase).lerp(cMid, THREE.MathUtils.smoothstep(hNorm, 0.2, 0.75));
    temp.lerp(cGoldRim, THREE.MathUtils.smoothstep(hNorm, 0.72, 1.0) * 0.55);

    colors[i * 3] = temp.r;
    colors[i * 3 + 1] = temp.g;
    colors[i * 3 + 2] = temp.b;
  }

  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function buildForegroundSpurGeometry() {
  const geo = new THREE.PlaneGeometry(34, 9, 64, 24);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i) + 1.5;
    pos.setZ(i, z);

    // Frame left and right edges, dip low in center so midground ridge stays clear
    const edgeLift = Math.pow(Math.min(Math.abs(x) / 11, 1.35), 2) * 2.4;
    const ripple = Math.sin(x * 0.45 + z * 0.5) * 0.25;
    pos.setY(i, -3.1 + edgeLift + ripple);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildTrailRibbonGeometry() {
  const points: THREE.Vector3[] = [];
  const steps = 90;
  for (let i = 0; i <= steps; i++) {
    const p = getTrailPoint(i / steps);
    p.y += 0.055;
    points.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 110, 0.09, 6, false);
}

function SwayingFlora() {
  const groupRef = useRef<THREE.Group>(null);
  const tufts = useMemo(() => {
    const items: { pos: [number, number, number]; scale: number; rot: number }[] = [];
    for (let i = 0; i < 24; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (6.8 + (i % 7) * 1.15);
      const z = -1.2 + ((i * 1.37) % 3.2);
      const edgeLift = Math.pow(Math.min(Math.abs(x) / 11, 1.35), 2) * 2.4;
      const y = -3.0 + edgeLift + Math.sin(x * 0.45 + z * 0.5) * 0.25;
      items.push({
        pos: [x, y, z],
        scale: 0.7 + (i % 4) * 0.25,
        rot: (i * 0.9) % Math.PI,
      });
    }
    return items;
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      child.rotation.z = Math.sin(t * 1.35 + idx * 0.7) * 0.08;
    });
  });

  return (
    <group ref={groupRef}>
      {tufts.map((tuft, idx) => (
        <mesh
          key={idx}
          position={tuft.pos}
          rotation={[0, tuft.rot, 0]}
          scale={tuft.scale}
        >
          <coneGeometry args={[0.18, 0.65, 5]} />
          <meshStandardMaterial color="#182b21" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export function MountainRanges() {
  const midgroundGeo = useMemo(() => buildMidgroundGeometry(), []);
  const distantGeo = useMemo(() => buildDistantGeometry(), []);
  const foregroundGeo = useMemo(() => buildForegroundSpurGeometry(), []);
  const trailGeo = useMemo(() => buildTrailRibbonGeometry(), []);

  return (
    <group>
      {/* Layer 1: Distant Sahyadri Escarpments */}
      <mesh geometry={distantGeo}>
        <meshStandardMaterial
          vertexColors
          roughness={0.95}
          metalness={0.04}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Layer 2: Midground Sculpted Ridge & Valley */}
      <mesh geometry={midgroundGeo}>
        <meshStandardMaterial
          vertexColors
          roughness={0.9}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Winding trekking trail ribbon along the ridge crest */}
      <mesh geometry={trailGeo}>
        <meshStandardMaterial
          color="#c8b37b"
          roughness={0.85}
          emissive="#4a3c19"
          emissiveIntensity={0.22}
        />
      </mesh>

      {/* Layer 3: Foreground framing spur + wind-swayed flora */}
      <mesh geometry={foregroundGeo}>
        <meshStandardMaterial color="#0d1712" roughness={0.98} />
      </mesh>
      <SwayingFlora />
    </group>
  );
}
