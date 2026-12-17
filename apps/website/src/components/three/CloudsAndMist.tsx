"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function createCloudTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    // Multi-lobe radial puffs for organic volumetric cloud look
    const puffs = [
      { x: 0.5, y: 0.54, r: 0.42, a: 0.72 },
      { x: 0.32, y: 0.58, r: 0.31, a: 0.58 },
      { x: 0.68, y: 0.57, r: 0.32, a: 0.58 },
      { x: 0.45, y: 0.41, r: 0.29, a: 0.54 },
      { x: 0.59, y: 0.45, r: 0.27, a: 0.48 },
    ];

    for (const p of puffs) {
      const cx = p.x * size;
      const cy = p.y * size;
      const radius = p.r * size;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      grad.addColorStop(0, `rgba(255, 252, 242, ${p.a})`);
      grad.addColorStop(0.55, `rgba(235, 232, 220, ${p.a * 0.45})`);
      grad.addColorStop(1, "rgba(235, 232, 220, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface CloudSpec {
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
  speed: number;
  baseOpacity: number;
  isValleyMist: boolean;
}

interface CloudsAndMistProps {
  rainRef: { current: number };
  isCompactViewport?: boolean;
}

export function CloudsAndMist({
  rainRef,
  isCompactViewport = false,
}: CloudsAndMistProps) {
  const cloudGroupRef = useRef<THREE.Group>(null);
  const texture = useMemo(() => createCloudTexture(), []);

  const clouds = useMemo<CloudSpec[]>(() => {
    const items: CloudSpec[] = [];
    const highCount = isCompactViewport ? 10 : 16;
    const mistCount = isCompactViewport ? 6 : 10;

    // High volumetric mountain clouds traveling across peaks
    for (let i = 0; i < highCount; i++) {
      items.push({
        x: -28 + i * (56 / highCount) + ((i % 3) - 1) * 1.4,
        y: 2.8 + (i % 4) * 0.9,
        z: -16 - (i % 5) * 3.8,
        scaleX: 8.5 + (i % 4) * 2.4,
        scaleY: 3.4 + (i % 3) * 0.9,
        speed: 0.42 + (i % 4) * 0.12,
        baseOpacity: 0.42 + (i % 3) * 0.09,
        isValleyMist: false,
      });
    }

    // Low-lying valley mist drifting between foreground spur and midground ridge
    for (let i = 0; i < mistCount; i++) {
      items.push({
        x: -22 + i * (44 / mistCount),
        y: -0.7 + (i % 3) * 0.45,
        z: -4.5 - (i % 4) * 2.0,
        scaleX: 11.5 + (i % 3) * 3.0,
        scaleY: 3.4 + (i % 2) * 0.8,
        speed: 0.28 + (i % 3) * 0.09,
        baseOpacity: 0.3 + (i % 2) * 0.08,
        isValleyMist: true,
      });
    }

    return items;
  }, [isCompactViewport]);

  const dawnCloudColor = useMemo(() => new THREE.Color("#f6e4bc"), []);
  const rainCloudColor = useMemo(() => new THREE.Color("#9fb0a8"), []);
  const mistColor = useMemo(() => new THREE.Color("#c8d6ce"), []);
  const workingColor = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    if (!cloudGroupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const rain = rainRef.current;

    cloudGroupRef.current.children.forEach((child, idx) => {
      const spec = clouds[idx];
      if (!spec) return;

      const speedBoost = 1 + rain * 0.45;
      child.position.x += spec.speed * speedBoost * dt;
      if (child.position.x > 29) {
        child.position.x = -29;
      }

      const sprite = child as THREE.Sprite;
      const mat = sprite.material;
      if (spec.isValleyMist) {
        mat.color.copy(mistColor);
        mat.opacity = THREE.MathUtils.lerp(
          spec.baseOpacity,
          spec.baseOpacity + 0.24,
          rain
        );
      } else {
        workingColor.copy(dawnCloudColor).lerp(rainCloudColor, rain);
        mat.color.copy(workingColor);
        mat.opacity = THREE.MathUtils.lerp(
          spec.baseOpacity,
          spec.baseOpacity + 0.22,
          rain
        );
      }
    });
  });

  return (
    <group ref={cloudGroupRef}>
      {clouds.map((spec, idx) => (
        <sprite
          key={idx}
          position={[spec.x, spec.y, spec.z]}
          scale={[spec.scaleX, spec.scaleY, 1]}
        >
          <spriteMaterial
            map={texture}
            transparent
            opacity={spec.baseOpacity}
            depthWrite={false}
            fog={spec.isValleyMist}
          />
        </sprite>
      ))}
    </group>
  );
}
