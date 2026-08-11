"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { COLORS } from "@/lib/tokens";

export const PATH_START_Z = 6;
export const PATH_END_Z = -140;

/**
 * mulberry32, seeded. The field has to be built during render, and
 * `Math.random` there would hand back a different road on every re-render.
 * A fixed seed also means the layout is reproducible between sessions.
 */
function makeRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/*
 * The whole point of this field is the metaphor: particles near the cane are
 * lit, particles further down the road are still grey, and walking forward
 * (scrolling) converts one into the other. That decision is per-particle and
 * changes every frame, so it lives in the shader — pushing 7,000 colour
 * updates through the CPU each frame would be the one thing on this page
 * heavy enough to drop frames.
 */
const vertexShader = /* glsl */ `
  uniform float uCamZ;
  uniform float uTime;
  uniform float uProgress;
  uniform float uSize;
  uniform vec3 uWarm;
  uniform vec3 uTeal;
  uniform vec3 uUnlit;

  attribute float aTint;
  attribute float aSeed;
  attribute float aFloating;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 pos = position;

    // Only the airborne motes drift; the ground path stays put so the road
    // reads as solid ground rather than a swarm.
    pos.y += sin(uTime * 0.5 + aSeed * 6.2831) * 0.09 * aFloating;
    pos.x += cos(uTime * 0.37 + aSeed * 6.2831) * 0.06 * aFloating;

    // Positive = the particle is ahead of the camera, down the road.
    float rel = uCamZ - pos.z;

    // Lit close in, grey far out. Particles behind the camera stay lit: the
    // road you have already walked does not go dark again.
    float lit = 1.0 - smoothstep(7.0, 30.0, rel);

    // Confidence builds as the page progresses — the lamp reaches further.
    lit = clamp(lit + uProgress * 0.18, 0.0, 1.0);

    vec3 tint = mix(uWarm, uTeal, aTint);
    vColor = mix(uUnlit, tint, lit);

    // Fade into the fog far ahead, and out again once well behind.
    float far = 1.0 - smoothstep(55.0, 105.0, rel);
    float behind = 1.0 - smoothstep(4.0, 14.0, -rel);
    vAlpha = far * behind * (0.35 + lit * 0.65);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    // Clamped so particles passing close to the camera stay grains of light
    // rather than swelling into blobs across the headline.
    gl_PointSize = clamp(
      uSize * (0.65 + lit * 0.55) * (26.0 / -mvPosition.z),
      0.8,
      7.0
    );
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Round, soft-edged points. Cheaper and sharper than a sprite texture.
    float d = length(gl_PointCoord - vec2(0.5));
    float mask = smoothstep(0.5, 0.08, d);
    if (mask <= 0.001) discard;
    gl_FragColor = vec4(vColor, mask * vAlpha);
  }
`;

type ParticlePathProps = {
  count: number;
  /** Reads 0..1 page progress; frozen scenes pass a constant. */
  getProgress: () => number;
  animate: boolean;
};

export function ParticlePath({ count, getProgress, animate }: ParticlePathProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const tints = new Float32Array(count);
    const seeds = new Float32Array(count);
    const floating = new Float32Array(count);

    const depth = PATH_START_Z - PATH_END_Z;
    const random = makeRandom(0x0d0dbeef);

    for (let i = 0; i < count; i += 1) {
      const z = PATH_START_Z - random() * depth;

      // A fifth of the field floats above the path as dust motes; the rest
      // lays out the walkable road surface. Kept low and narrow so the field
      // stays a road under the copy instead of confetti across it.
      const isFloating = random() < 0.2;

      let x: number;
      let y: number;

      if (isFloating) {
        x = (random() - 0.5) * 9;
        y = -1.1 + random() * 2.1;
      } else {
        // Two soft rails plus scatter between them: enough structure to read
        // as a path, loose enough to avoid looking like a printed line.
        const rail = random();
        const side = random() < 0.5 ? -1 : 1;
        x =
          rail < 0.55
            ? side * (1.5 + random() * 0.5)
            : (random() - 0.5) * 4.4;
        y = -1.75 + random() * 0.18;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      // Warm glow leads, signal teal accents — the cane light against the
      // sensor/location colour.
      tints[i] = random() < 0.26 ? 1 : 0;
      seeds[i] = random();
      floating[i] = isFloating ? 1 : 0;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aTint", new THREE.BufferAttribute(tints, 1));
    geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute("aFloating", new THREE.BufferAttribute(floating, 1));
    // The field is authored around the origin and never moves, so a hand-set
    // bounding sphere spares three.js the per-frame recompute.
    geo.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(0, 0, (PATH_START_Z + PATH_END_Z) / 2),
      depth,
    );

    return geo;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uCamZ: { value: 0 },
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uSize: { value: 1.35 },
      uWarm: { value: new THREE.Color(COLORS.warmGlow) },
      uTeal: { value: new THREE.Color(COLORS.signalTeal) },
      uUnlit: { value: new THREE.Color(COLORS.stoneGrey).multiplyScalar(0.42) },
    }),
    [],
  );

  useFrame(({ camera, clock }) => {
    const material = materialRef.current;
    if (!material) return;

    material.uniforms.uCamZ.value = camera.position.z;
    material.uniforms.uProgress.value = getProgress();
    if (animate) material.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
