"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import { useSceneProfile } from "@/lib/sceneProfile";

/*
 * `ssr: false` is only legal inside a Client Component, which is the whole
 * reason this wrapper exists: three.js touches `window` at import time and
 * the scene has nothing to contribute to the server-rendered HTML.
 */
const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

/**
 * Painted immediately, and left in place behind the canvas. It carries the
 * night-road look on its own, so the page never waits on WebGL to look
 * finished — and it is the entire visual for `none`-tier visitors.
 */
function StaticBackdrop() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: `
          radial-gradient(120% 80% at 50% 88%, rgba(255, 176, 92, 0.16) 0%, transparent 58%),
          radial-gradient(90% 60% at 78% 14%, rgba(79, 216, 196, 0.09) 0%, transparent 60%),
          linear-gradient(180deg, #0b1220 0%, #141c30 46%, #0b1220 100%)
        `,
      }}
    />
  );
}

/**
 * Ambience only. It is `aria-hidden` and non-interactive: every fact on this
 * page is carried by the DOM above it, and nothing here is required to read,
 * navigate, or sign up.
 */
export function BackgroundScene() {
  const profile = useSceneProfile();
  const [mounted, setMounted] = useState(false);

  // Hold the canvas back until the browser is idle so it never competes with
  // the hero text for the first paint. Loading speed outranks the 3D.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const idle = window.requestIdleCallback;
    if (typeof idle === "function") {
      const handle = idle(() => setMounted(true), { timeout: 2000 });
      return () => window.cancelIdleCallback?.(handle);
    }

    const timer = window.setTimeout(() => setMounted(true), 600);
    return () => window.clearTimeout(timer);
  }, []);

  const showCanvas = mounted && profile !== null && profile.mode !== "none";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <StaticBackdrop />
      {showCanvas ? (
        <div className="absolute inset-0">
          <SceneCanvas profile={profile} />
        </div>
      ) : null}
      {/* Holds text contrast up over the brightest part of the particle
          field — the AA floor matters more here than the scene does. */}
      <div className="absolute inset-0 bg-ink-navy/45" />
    </div>
  );
}
