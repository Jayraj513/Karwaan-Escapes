"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

const skyVertexShader = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const skyFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uRain;
  uniform vec3 uSunDir;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    float horizon = smoothstep(-0.08, 0.36, dir.y);

    // Clear dawn palette (Deep Charcoal zenith -> Emerald twilight -> Warm Amber/Gold horizon)
    vec3 clearZenith = vec3(0.055, 0.086, 0.075);
    vec3 clearMid = vec3(0.118, 0.215, 0.172);
    vec3 clearHorizon = vec3(0.76, 0.58, 0.24);

    // Monsoon overcast palette (Deep Slate -> Misty Olive-Grey -> Silver Mist)
    vec3 rainZenith = vec3(0.050, 0.068, 0.066);
    vec3 rainMid = vec3(0.105, 0.145, 0.135);
    vec3 rainHorizon = vec3(0.24, 0.29, 0.27);

    vec3 zenith = mix(clearZenith, rainZenith, uRain);
    vec3 mid = mix(clearMid, rainMid, uRain);
    vec3 hor = mix(clearHorizon, rainHorizon, uRain);

    vec3 sky = mix(hor, mid, smoothstep(0.0, 0.42, horizon));
    sky = mix(sky, zenith, smoothstep(0.35, 0.95, horizon));

    // Animated golden sunrise glow behind distant Sahyadri saddle
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunGlow = pow(sunDot, 12.0) * 0.55 + pow(sunDot, 96.0) * 0.95;
    float sunBreathing = 0.92 + 0.08 * sin(uTime * 0.4);
    vec3 goldLight = vec3(0.95, 0.80, 0.32);

    sky += goldLight * sunGlow * sunBreathing * (1.0 - uRain * 0.78);

    // Subtle atmospheric horizon band
    float band = exp(-abs(dir.y - 0.06) * 9.0) * (1.0 - uRain * 0.65);
    sky += vec3(0.90, 0.72, 0.28) * band * 0.22;

    gl_FragColor = vec4(sky, 1.0);
  }
`;

interface SunriseSkyProps {
  rainRef: { current: number };
}

export function SunriseSky({ rainRef }: SunriseSkyProps) {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const sunDiscRef = useRef<THREE.Mesh>(null);
  const sunHaloRef = useRef<THREE.Mesh>(null);

  const sunDirection = useMemo(
    () => new THREE.Vector3(7.5, 4.2, -32).normalize(),
    []
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRain: { value: 0 },
      uSunDir: { value: sunDirection },
    }),
    [sunDirection]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const rain = rainRef.current;

    // Gentle sunrise arc elevation oscillation
    const sunY = 4.2 + Math.sin(t * 0.14) * 0.45;
    sunDirection.set(7.5, sunY, -32).normalize();

    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = t;
      skyMatRef.current.uniforms.uRain.value = rain;
    }

    if (sunLightRef.current) {
      sunLightRef.current.position.set(14, 9 + Math.sin(t * 0.14) * 0.8, -28);
      sunLightRef.current.intensity = THREE.MathUtils.lerp(2.7, 0.85, rain);
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.85, 0.55, rain);
    }

    if (sunDiscRef.current) {
      sunDiscRef.current.position.set(9.5, 5.2 + Math.sin(t * 0.14) * 0.5, -42);
      const mat = sunDiscRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(0.75, 0.12, rain);
    }

    if (sunHaloRef.current) {
      sunHaloRef.current.position.set(9.5, 5.2 + Math.sin(t * 0.14) * 0.5, -42.5);
      const scale = 1 + Math.sin(t * 0.6) * 0.05;
      sunHaloRef.current.scale.set(scale, scale, 1);
      const mat = sunHaloRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.lerp(0.24, 0.04, rain);
    }
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={[95, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={skyVertexShader}
          fragmentShader={skyFragmentShader}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Glowing dawn sun disc & soft atmospheric corona */}
      <mesh ref={sunDiscRef} position={[9.5, 5.2, -42]}>
        <circleGeometry args={[1.9, 32]} />
        <meshBasicMaterial
          color="#f7de7a"
          transparent
          opacity={0.75}
          fog={false}
        />
      </mesh>
      <mesh ref={sunHaloRef} position={[9.5, 5.2, -42.5]}>
        <circleGeometry args={[6.5, 32]} />
        <meshBasicMaterial
          color="#e7c943"
          transparent
          opacity={0.22}
          fog={false}
        />
      </mesh>

      {/* Directional golden sunrise light casting terrain depth */}
      <directionalLight
        ref={sunLightRef}
        position={[14, 9, -28]}
        intensity={2.7}
        color="#ffd978"
      />
      <directionalLight
        position={[-12, 8, 10]}
        intensity={0.55}
        color="#6a8c7a"
      />
      <hemisphereLight
        ref={hemiLightRef}
        args={["#a4bfb0", "#111513", 0.85]}
      />
    </>
  );
}
