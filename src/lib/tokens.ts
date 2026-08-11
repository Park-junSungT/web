/**
 * Brand colours, mirrored from the `@theme` block in `globals.css` so the
 * WebGL scene and the DOM stay in sync. Keep both lists in step when a token
 * changes.
 */
export const COLORS = {
  inkNavy: "#0b1220",
  deepIndigo: "#141c30",
  warmGlow: "#ffb05c",
  signalTeal: "#4fd8c4",
  mistWhite: "#f3efe6",
  stoneGrey: "#7c8494",
} as const;

/**
 * Path of the Draco-compressed cane model.
 *
 * The asset (`dodeurim-cane.glb`) is not committed to this repository. Until
 * it is, the scene draws a procedural stand-in that matches the same white
 * aluminium material spec. Drop the file into `public/models/` and set
 * `NEXT_PUBLIC_CANE_MODEL_URL=/models/dodeurim-cane.glb` to switch over.
 */
export const CANE_MODEL_URL = process.env.NEXT_PUBLIC_CANE_MODEL_URL || null;

/**
 * Source for the explainer video in the bridge section. Left unset so the
 * section renders its placeholder instead of requesting a missing file.
 */
export const BRIDGE_VIDEO_URL = process.env.NEXT_PUBLIC_BRIDGE_VIDEO_URL || null;
export const BRIDGE_VIDEO_POSTER_URL =
  process.env.NEXT_PUBLIC_BRIDGE_VIDEO_POSTER_URL || null;
/** WebVTT captions. Ship these with the video — part of the audience is deaf-blind. */
export const BRIDGE_VIDEO_CAPTIONS_URL =
  process.env.NEXT_PUBLIC_BRIDGE_VIDEO_CAPTIONS_URL || null;
