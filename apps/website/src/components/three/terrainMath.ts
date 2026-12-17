import * as THREE from "three";

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

/**
 * Ridged multifractal noise tuned to produce steep Western Ghats / Sahyadri
 * basalt escarpments and plateau ridges.
 */
export function ridgeFbm(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amp = 0.56;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    const n = valueNoise(x * freq, y * freq);
    const ridge = 1 - Math.abs(n * 2 - 1);
    value += amp * Math.pow(ridge, 1.35);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

/**
 * Returns the exact world Y elevation of the midground trekking ridge at (x, z).
 * Shared by the terrain geometry, trail path, and walking trekkers.
 */
export function getMidgroundHeight(x: number, z: number): number {
  // Primary ridge runs diagonally across z ≈ -8 to -13 so it frames cleanly above hero headline
  const ridgeCenterZ = -10.5 + Math.sin(x * 0.16) * 2.1;
  const distFromRidge = Math.abs(z - ridgeCenterZ);
  const ridgeProfile = Math.exp(-(distFromRidge * distFromRidge) / 36);

  // Sculpted Sahyadri crest + plateau undulations
  const macro = ridgeFbm(x * 0.11 + 4.2, z * 0.11 - 2.1, 4) * 3.8;
  const cliffStep = Math.sin(x * 0.28 + 0.5) * 0.45 + Math.cos(x * 0.12) * 0.55;
  const valleyDrop = z > -5 ? (z + 5) * 0.18 : 0;

  return -2.1 + ridgeProfile * (2.6 + macro * 0.72) + cliffStep * ridgeProfile - valleyDrop;
}

/**
 * Returns a smooth point along the visible ridge trekking trail for progress t in [0, 1].
 */
export function getTrailPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
  const clamped = ((t % 1) + 1) % 1;
  // Trail winds from left-midground (-11.5) up across the sunlit crest to right (+12.5)
  const x = THREE.MathUtils.lerp(-11.5, 12.5, clamped);
  // Subtle serpentine switchback along the ridge spine
  const z =
    -10.2 +
    Math.sin(x * 0.16) * 2.1 +
    Math.sin(clamped * Math.PI * 3.0) * 0.85;
  const y = getMidgroundHeight(x, z);
  return target.set(x, y, z);
}

/**
 * Returns distant Sahyadri mountain range elevation (solid grounded basalt ridges).
 */
export function getDistantRangeHeight(x: number, z: number): number {
  const n = ridgeFbm(x * 0.055 + 11.4, z * 0.055 + 3.2, 4);
  // Subtle flat-topped Sahyadri plateau clamping
  const plateau = Math.min(n * 1.08, 0.88);
  // Ground the front and back skirts smoothly into a solid mountain range
  const zProfile = Math.exp(-Math.pow((z + 30) / 8.5, 2));
  const saddle = 0.55 + 0.45 * Math.sin(x * 0.085 + 0.8);
  return -4.2 + zProfile * (3.6 + plateau * 6.8 * saddle);
}
