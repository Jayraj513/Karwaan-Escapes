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
  uniform float uDusk;
  uniform float uCoastSun;
  uniform vec3 uSunDir;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float horizon = smoothstep(-0.08, 0.38, dir.y);

    // Clear dawn palette
    vec3 clearZenith = vec3(0.055, 0.086, 0.075);
    vec3 clearMid = vec3(0.118, 0.215, 0.172);
    vec3 clearHorizon = vec3(0.76, 0.58, 0.24);

    // Dusk / starlight camp palette
    vec3 duskZenith = vec3(0.032, 0.045, 0.060);
    vec3 duskMid = vec3(0.075, 0.125, 0.120);
    vec3 duskHorizon = vec3(0.42, 0.29, 0.16);

    // Monsoon overcast palette
    vec3 rainZenith = vec3(0.048, 0.066, 0.065);
    vec3 rainMid = vec3(0.105, 0.145, 0.135);
    vec3 rainHorizon = vec3(0.24, 0.29, 0.27);

    // Coastal sunrise finale palette
    vec3 coastHorizon = vec3(0.86, 0.64, 0.26);

    vec3 zenith = mix(clearZenith, duskZenith, uDusk);
    vec3 mid = mix(clearMid, duskMid, uDusk);
    vec3 hor = mix(clearHorizon, duskHorizon, uDusk);
    hor = mix(hor, coastHorizon, uCoastSun * 0.85);

    zenith = mix(zenith, rainZenith, uRain);
    mid = mix(mid, rainMid, uRain);
    hor = mix(hor, rainHorizon, uRain);

    vec3 sky = mix(hor, mid, smoothstep(0.0, 0.42, horizon));
    sky = mix(sky, zenith, smoothstep(0.35, 0.95, horizon));

    // Animated golden sunrise glow
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float sunGlow = pow(sunDot, 12.0) * 0.55 + pow(sunDot, 96.0) * 0.95;
    float sunBreathing = 0.92 + 0.08 * sin(uTime * 0.4);
    vec3 goldLight = vec3(0.96, 0.81, 0.34);

    float sunVisibility = (1.0 - uRain * 0.82) * mix(1.0, 0.45, uDusk * (1.0 - uCoastSun));
    sky += goldLight * sunGlow * sunBreathing * sunVisibility;

    float band = exp(-abs(dir.y - 0.06) * 9.0) * sunVisibility;
    sky += vec3(0.90, 0.72, 0.28) * band * 0.24;

    gl_FragColor = vec4(sky, 1.0);
  }
`;

interface SunriseSkyProps {
  rainRef: { current: number };
  scrollRef: { current: number };
}

export function SunriseSky({ rainRef, scrollRef }: SunriseSkyProps) {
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
      uDusk: { value: 0 },
      uCoastSun: { value: 0 },
      uSunDir: { value: sunDirection },
    }),
    [sunDirection]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const rain = rainRef.current;
    const s = scrollRef.current;

    // Dusk deepens mid-journey (0.25..0.85), coastal sunrise blooms at end (0.82..1.0)
    const dusk =
      THREE.MathUtils.smoothstep(s, 0.2, 0.45) *
      (1 - THREE.MathUtils.smoothstep(s, 0.84, 0.98) * 0.85);
    const coastSun = THREE.MathUtils.smoothstep(s, 0.82, 0.98);

    const sunX = THREE.MathUtils.lerp(7.5, 11.5, s);
    const sunY =
      4.2 - dusk * 2.1 + coastSun * 2.4 + Math.sin(t * 0.14) * 0.35;
    sunDirection.set(sunX, sunY, -32).normalize();

    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = t;
      skyMatRef.current.uniforms.uRain.value = rain;
      skyMatRef.current.uniforms.uDusk.value = dusk;
      skyMatRef.current.uniforms.uCoastSun.value = coastSun;
    }

    if (sunLightRef.current) {
      sunLightRef.current.position.set(sunX * 1.5, Math.max(sunY * 1.6, 2.5), -28);
      const baseIntensity = THREE.MathUtils.lerp(2.7, 1.1, dusk) + coastSun * 1.4;
      sunLightRef.current.intensity = THREE.MathUtils.lerp(baseIntensity, 0.85, rain);
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        0.9 - dusk * 0.25 + coastSun * 0.25,
        0.55,
        rain
      );
    }

    const discVis = (1 - rain * 0.82) * (1 - dusk * 0.55 + coastSun * 0.65);

    if (sunDiscRef.current) {
      sunDiscRef.current.position.set(
        sunX * 1.25,
        Math.max(sunY * 1.2, 1.6),
        -42
      );
      const mat = sunDiscRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.clamp(discVis * 0.78, 0.06, 0.85);
    }

    if (sunHaloRef.current) {
      sunHaloRef.current.position.set(
        sunX * 1.25,
        Math.max(sunY * 1.2, 1.6),
        -42.5
      );
      const scale = 1 + Math.sin(t * 0.6) * 0.05 + coastSun * 0.2;
      sunHaloRef.current.scale.set(scale, scale, 1);
      const mat = sunHaloRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = THREE.MathUtils.clamp(discVis * 0.25, 0.03, 0.35);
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
