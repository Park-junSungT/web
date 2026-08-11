"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Page scroll progress, 0 at the top and 1 at the bottom.
 *
 * The 3D background lives in its own react-three-fiber reconciler root, so
 * React context and refs do not cross into it. A module-level store keeps the
 * value reachable from `useFrame` without re-rendering anything per frame —
 * which matters, because the scene reads this 60 times a second.
 */
const store = { value: 0 };

let subscribers = 0;
let detach: (() => void) | null = null;

function measure() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  store.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
}

function attach() {
  measure();
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure);
  return () => {
    window.removeEventListener("scroll", measure);
    window.removeEventListener("resize", measure);
  };
}

/**
 * Starts (and reference-counts) the shared scroll listener. Returns the store
 * itself so callers can read `.value` inside an animation frame.
 */
export function useScrollProgressStore() {
  useEffect(() => {
    subscribers += 1;
    if (subscribers === 1) detach = attach();
    return () => {
      subscribers -= 1;
      if (subscribers === 0 && detach) {
        detach();
        detach = null;
      }
    };
  }, []);

  return store;
}

/** Reads the current progress without subscribing. */
export function readScrollProgress() {
  return store.value;
}

/**
 * Fires once when an element first scrolls into view. Used for the DOM
 * reveals and to defer mounting the explainer video until it is reachable.
 */
export function useInView<T extends HTMLElement>(rootMargin = "0px 0px -12% 0px") {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // No observer support: reveal on the next task rather than synchronously,
    // which would cascade a second render straight out of this effect.
    if (typeof IntersectionObserver === "undefined") {
      const timer = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return { ref, inView };
}
