"use client";

import { useSyncExternalStore } from "react";

/**
 * How much of the 3D background a given visitor should get.
 *
 * - `full`     — animated scene, full particle field
 * - `reduced`  — animated scene, thinned particle field and capped resolution
 * - `frozen`   — scene renders a single frame and never animates again
 *                (`prefers-reduced-motion`)
 * - `none`     — no WebGL at all; the CSS backdrop stands in for the scene
 */
export type SceneMode = "full" | "reduced" | "frozen" | "none";

export type SceneProfile = {
  mode: SceneMode;
  particleCount: number;
  dpr: [number, number];
};

const PROFILES: Record<SceneMode, SceneProfile> = {
  full: { mode: "full", particleCount: 7000, dpr: [1, 2] },
  reduced: { mode: "reduced", particleCount: 2200, dpr: [1, 1.25] },
  frozen: { mode: "frozen", particleCount: 4000, dpr: [1, 1.5] },
  none: { mode: "none", particleCount: 0, dpr: [1, 1] },
};

type NavigatorWithHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
};

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function detect(): SceneProfile {
  const nav = navigator as NavigatorWithHints;

  // Data saver and genuinely constrained hardware get the flat backdrop —
  // the 3D layer is decoration, and nothing on the page depends on it.
  if (nav.connection?.saveData) return PROFILES.none;
  if (!hasWebGL()) return PROFILES.none;

  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  if (memory <= 2 || cores <= 2) return PROFILES.none;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return PROFILES.frozen;
  }

  const slowLink = /^(slow-2g|2g|3g)$/.test(nav.connection?.effectiveType ?? "");
  if (memory <= 4 || cores <= 4 || slowLink) return PROFILES.reduced;

  return PROFILES.full;
}

/*
 * Device capability is external state, so it is read through
 * `useSyncExternalStore` rather than an effect. The snapshot is cached
 * because the hook requires a stable reference between renders — returning a
 * fresh object each call would loop forever.
 */
let cached: SceneProfile | null = null;

function getSnapshot(): SceneProfile {
  cached ??= detect();
  return cached;
}

/** Nothing capability-dependent exists on the server. */
function getServerSnapshot(): SceneProfile | null {
  return null;
}

function subscribe(onChange: () => void) {
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const handle = () => {
    cached = detect();
    onChange();
  };

  motionQuery.addEventListener("change", handle);
  return () => motionQuery.removeEventListener("change", handle);
}

/**
 * Returns `null` during server render and the first client render, so callers
 * show their static fallback until the real capability check has run.
 */
export function useSceneProfile(): SceneProfile | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
