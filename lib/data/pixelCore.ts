/**
 * Geek Room — Pixel Core stages
 *
 * The voxel Pixel Core (components/animations/PixelCore.tsx) rebuilds itself
 * from one stage to the next as the visitor scrolls from the top of a page
 * (first stage) to the bottom (last stage). Glyphs must exist in
 * lib/data/pixelFont.ts. Colours are design tokens from app/globals.css.
 */

import type { PixelCoreStage } from "@/lib/types";

export const pixelCoreStages: PixelCoreStage[] = [
  { glyphs: ">_", label: "boot", color: "var(--m-teal-bright)" },
  { glyphs: "</>", label: "build", color: "var(--color-gr-info)" },
  { glyphs: "{}", label: "debug", color: "var(--color-gr-warning)" },
  { glyphs: "GR", label: "geek room", color: "var(--color-gr-accent-2)" },
];
