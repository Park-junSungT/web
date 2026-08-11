"use client";

import { Component, Suspense, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

import { COLORS, CANE_MODEL_URL } from "@/lib/tokens";

/*
 * White aluminium, per the material spec: metallic 0.9–1.0, roughness
 * 0.25–0.4. Applied to the procedural stand-in and re-applied over whatever
 * the GLB ships with, so both paths look identical under the same lighting.
 */
const ALUMINIUM = {
  color: "#e8eaee",
  metalness: 0.95,
  roughness: 0.32,
} as const;

type CaneProps = {
  getProgress: () => number;
  animate: boolean;
};

/**
 * Keeps the cane in a fixed relationship to the camera — held in the
 * viewer's right hand, planted slightly ahead — and ramps the tip light as
 * the page progresses.
 */
function CaneRig({ getProgress, animate, children }: CaneProps & { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const sensor = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ camera, clock }) => {
    const progress = getProgress();

    if (group.current) {
      // Far enough right and back that it frames the copy rather than
      // crossing it, at roughly arm's length. On a phone the horizontal field
      // of view is much narrower, so it has to come inward to stay on screen.
      const aspect = (camera as THREE.PerspectiveCamera).aspect ?? 1.6;
      const x = THREE.MathUtils.lerp(
        0.95,
        1.85,
        THREE.MathUtils.clamp((aspect - 0.5) / 1.1, 0, 1),
      );
      group.current.position.set(x, -0.55, camera.position.z - 4.2);
      // A slow sway, as if it were being tapped along the path. Amplitude is
      // tiny — this is background texture, not a performance.
      group.current.rotation.z = animate
        ? -0.22 + Math.sin(clock.elapsedTime * 1.1) * 0.035
        : -0.22;
      group.current.rotation.x = 0.06;
    }

    // Trust accumulates as you scroll, so the sensor gets brighter.
    const brightness = 3 + progress * 22;
    if (light.current) light.current.intensity = brightness;
    if (sensor.current) {
      sensor.current.emissiveIntensity = 2.4 + progress * 4.5;
    }
  });

  return (
    <group ref={group}>
      {children}

      {/* Tip sensor: a small emissive bead plus the light it casts. */}
      <mesh position={[0, -1.02, 0]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshStandardMaterial
          ref={sensor}
          color={COLORS.warmGlow}
          emissive={COLORS.warmGlow}
          emissiveIntensity={2.4}
          toneMapped={false}
        />
      </mesh>

      <pointLight
        ref={light}
        position={[0, -1.02, 0]}
        color={COLORS.warmGlow}
        intensity={3}
        distance={26}
        decay={1.7}
      />
    </group>
  );
}

/**
 * Stand-in geometry for `dodeurim-cane.glb`: a tapered shaft, a grip, and the
 * sensor housing at the tip. Same silhouette and material as the real model,
 * so the scene is complete before the asset lands.
 */
function ProceduralCane() {
  const shaft = useMemo(
    () => new THREE.CylinderGeometry(0.022, 0.032, 2.0, 14),
    [],
  );
  const grip = useMemo(
    () => new THREE.CylinderGeometry(0.045, 0.045, 0.34, 14),
    [],
  );
  const collar = useMemo(
    () => new THREE.TorusGeometry(0.05, 0.012, 8, 20),
    [],
  );

  return (
    <group>
      <mesh geometry={shaft} position={[0, 0, 0]}>
        <meshStandardMaterial {...ALUMINIUM} />
      </mesh>

      {/* Grip, angled slightly off the shaft axis. */}
      <mesh geometry={grip} position={[0.03, 1.06, 0]} rotation={[0, 0, -0.12]}>
        <meshStandardMaterial color="#cdd2da" metalness={0.55} roughness={0.55} />
      </mesh>

      {/* Sensor collar, set well up the shaft so it reads separately from
          the glowing tip rather than merging into it. */}
      <mesh geometry={collar} position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial
          color={COLORS.signalTeal}
          metalness={0.4}
          roughness={0.3}
          emissive={COLORS.signalTeal}
          emissiveIntensity={0.55}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function GltfCane({ url }: { url: string }) {
  // `true` enables the Draco decoder, since the shipped model is compressed.
  const { scene } = useGLTF(url, true);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    const material = new THREE.MeshStandardMaterial(ALUMINIUM);
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.material = material;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
    return clone;
  }, [scene]);

  return <primitive object={model} />;
}

/**
 * A missing, corrupt, or Draco-undecodable model must not take the page down
 * with it — the cane is decoration, and the procedural version is a complete
 * substitute.
 */
class CaneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("[dodream] cane model unavailable, using fallback", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function Cane({ getProgress, animate }: CaneProps) {
  return (
    <CaneRig getProgress={getProgress} animate={animate}>
      {CANE_MODEL_URL ? (
        <CaneErrorBoundary fallback={<ProceduralCane />}>
          <Suspense fallback={<ProceduralCane />}>
            <GltfCane url={CANE_MODEL_URL} />
          </Suspense>
        </CaneErrorBoundary>
      ) : (
        <ProceduralCane />
      )}
    </CaneRig>
  );
}

if (CANE_MODEL_URL) {
  useGLTF.preload(CANE_MODEL_URL, true);
}
