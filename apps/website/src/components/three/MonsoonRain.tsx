"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

interface MonsoonRainProps {
  rainRef: { current: number };
}

const DROP_COUNT = 650;

export function MonsoonRain({ rainRef }: MonsoonRainProps) {
  const linesRef = useRef<THREE.LineSegments>(null);
  const matRef = useRef<THREE.LineBasicMaterial>(null);

  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(DROP_COUNT * 6);
    const spd = new Float32Array(DROP_COUNT);

    for (let i = 0; i < DROP_COUNT; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 24634.6345;
      const s3 = Math.sin(i * 39.425) * 19283.421;
      const s4 = Math.sin(i * 91.113) * 14921.882;

      const x = ((s1 - Math.floor(s1)) - 0.5) * 32;
      const y = (s2 - Math.floor(s2)) * 15 - 3;
      const z = -((s3 - Math.floor(s3)) * 20) + 3;
      const len = 0.55 + (s4 - Math.floor(s4)) * 0.35;

      // Wind-slanted rain streak
      pos[i * 6] = x;
      pos[i * 6 + 1] = y;
      pos[i * 6 + 2] = z;

      pos[i * 6 + 3] = x - 0.14;
      pos[i * 6 + 4] = y - len;
      pos[i * 6 + 5] = z;

      spd[i] = 14 + (s4 - Math.floor(s4)) * 7;
    }

    return { positions: pos, speeds: spd };
  }, []);

  useFrame((_, delta) => {
    const rain = rainRef.current;
    if (matRef.current) {
      matRef.current.opacity = rain * 0.42;
    }

    if (!linesRef.current || rain < 0.02) return;

    const dt = Math.min(delta, 0.05);
    const attr = linesRef.current.geometry.attributes
      .position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    for (let i = 0; i < DROP_COUNT; i++) {
      const idx = i * 6;
      const dy = speeds[i] * dt;
      const dx = -2.4 * dt;

      arr[idx] += dx;
      arr[idx + 1] -= dy;
      arr[idx + 3] += dx;
      arr[idx + 4] -= dy;

      if (arr[idx + 1] < -3.5) {
        const dropLen = arr[idx + 1] - arr[idx + 4];
        const resetY = 11.5;
        const resetX = ((arr[idx] + 16) % 32) - 16;
        arr[idx] = resetX;
        arr[idx + 1] = resetY;
        arr[idx + 3] = resetX - 0.14;
        arr[idx + 4] = resetY - dropLen;
      }
    }

    attr.needsUpdate = true;
  });

  return (
    <lineSegments ref={linesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <lineBasicMaterial
        ref={matRef}
        color="#c6d8d0"
        transparent
        opacity={0}
        depthWrite={false}
      />
    </lineSegments>
  );
}
