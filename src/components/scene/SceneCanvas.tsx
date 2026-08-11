"use client";

import { useCallback, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { COLORS } from "@/lib/tokens";
import { readScrollProgress, useScrollProgressStore } from "@/lib/scroll";
import type { SceneProfile } from "@/lib/sceneProfile";
import { Cane } from "./Cane";
import { ParticlePath, PATH_START_Z } from "./ParticlePath";

/** How far down the road a full scroll carries the viewer. */
const TRAVEL = 101;

/** The frame the frozen (reduced-motion) scene settles on. */
const FROZEN_PROGRESS = 0.35;

/**
 * Walks the camera down the path. Progress is eased toward its target rather
 * than snapped, so a flicked scroll reads as steps taken rather than a jump
 * cut.
 */
function CameraDolly({
  getTarget,
  damped,
  onProgress,
}: {
  getTarget: () => number;
  damped: boolean;
  onProgress: (value: number) => void;
}) {
  const current = useRef(getTarget());

  useFrame(({ camera }, delta) => {
    const target = getTarget();

    if (damped) {
      // Frame-rate independent exponential smoothing.
      const k = 1 - Math.exp(-4.5 * Math.min(delta, 0.1));
      current.current += (target - current.current) * k;
    } else {
      current.current = target;
    }

    const progress = current.current;
    onProgress(progress);

    camera.position.z = PATH_START_Z - progress * TRAVEL;
    // The view lifts a touch as the path opens up ahead.
    camera.position.y = 0.35 + progress * 0.25;
    camera.lookAt(0, -0.35, camera.position.z - 12);
  });

  return null;
}

/** Renders exactly one frame for reduced-motion visitors, then stops. */
function RenderOnce() {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    invalidate();
  }, [invalidate]);

  return null;
}

export default function SceneCanvas({ profile }: { profile: SceneProfile }) {
  useScrollProgressStore();

  const frozen = profile.mode === "frozen";
  const animate = !frozen;

  // The eased progress the camera actually settled on. The particle field
  // reads the same value so the lighting and the dolly never disagree.
  const eased = useRef(frozen ? FROZEN_PROGRESS : 0);

  const getTarget = useCallback(
    () => (frozen ? FROZEN_PROGRESS : readScrollProgress()),
    [frozen],
  );
  const getEased = useCallback(() => eased.current, []);
  const setEased = useCallback((value: number) => {
    eased.current = value;
  }, []);

  return (
    <Canvas
      dpr={profile.dpr}
      frameloop={animate ? "always" : "demand"}
      camera={{ fov: 55, near: 0.1, far: 220, position: [0, 0.35, PATH_START_Z] }}
      gl={{
        alpha: true,
        antialias: profile.mode === "full",
        powerPreference: "high-performance",
      }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;

        /*
         * Metal is nothing but reflection — at metalness 0.95 the cane
         * renders pure black unless there is something to reflect. This
         * generates a small environment procedurally rather than fetching an
         * HDR, so the aluminium reads correctly with no network cost.
         */
        const pmrem = new THREE.PMREMGenerator(gl);
        const room = new RoomEnvironment();
        scene.environment = pmrem.fromScene(room, 0.04).texture;
        scene.environmentIntensity = 0.5;
        room.dispose?.();
        pmrem.dispose();
      }}
    >
      {/* Depth comes from fog: the road ahead genuinely disappears. */}
      <fog attach="fog" args={[COLORS.inkNavy, 6, 78]} />

      <ambientLight intensity={0.35} color={COLORS.deepIndigo} />
      {/* A cold key from above keeps the aluminium reading as metal without
          competing with the warm tip light. */}
      <directionalLight
        position={[3, 6, 4]}
        intensity={0.8}
        color={COLORS.mistWhite}
      />

      <CameraDolly getTarget={getTarget} damped={animate} onProgress={setEased} />

      <ParticlePath
        count={profile.particleCount}
        getProgress={getEased}
        animate={animate}
      />
      <Cane getProgress={getEased} animate={animate} />

      {frozen ? <RenderOnce /> : null}
    </Canvas>
  );
}
