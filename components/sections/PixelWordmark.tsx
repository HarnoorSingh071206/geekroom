"use client";

/**
 * Geek Room — Pixel Wordmark
 *
 * Renders text as a dot-matrix of square SVG cells using a hand-built
 * 5×7 bitmap font. Every cell of the grid is drawn (unlit cells are a faint
 * "LED" backdrop) so visitors can paint across the whole matrix:
 *
 * - Lit cells flicker in on mount (CSS `gr-px-in`, staggered via inline
 *   animation-delay computed deterministically to stay hydration-safe).
 * - Pointer move / tap paints the cell under the pointer with `paintColor`,
 *   which then fades back (CSS fill transition on `.gr-px`).
 * - Lit cells take their colour from the `--px-on` custom property, so a
 *   parent can recolour the whole wordmark by setting that variable.
 * - `prefers-reduced-motion` disables the intro and fade (see globals.css).
 *
 * The SVG is decorative (`aria-hidden`); the parent must provide real text.
 */

import { useEffect, useMemo, useRef } from "react";
// 5×7 bitmap glyphs live in lib/data/pixelFont.ts (shared with PixelCore)
import { GLYPHS, GLYPH_ROWS } from "@/lib/data/pixelFont";

const MARGIN = 1; // unlit cells around the text
const PAINT_HOLD_MS = 650;

interface Cell {
  x: number;
  y: number;
  lit: boolean;
  delay: number;
}

function buildMatrix(lines: string[]) {
  const lineWidths = lines.map((line) =>
    [...line.toUpperCase()].reduce(
      (w, ch, i) => w + (GLYPHS[ch]?.[0].length ?? 3) + (i > 0 ? 1 : 0),
      0
    )
  );
  const textCols = Math.max(...lineWidths);
  const textRows = lines.length * GLYPH_ROWS + (lines.length - 1) * 2;
  const cols = textCols + MARGIN * 2;
  const rows = textRows + MARGIN * 2;

  const lit = new Set<string>();
  lines.forEach((line, li) => {
    let x = MARGIN + Math.floor((textCols - lineWidths[li]) / 2);
    const y0 = MARGIN + li * (GLYPH_ROWS + 2);
    for (const ch of line.toUpperCase()) {
      const glyph = GLYPHS[ch] ?? GLYPHS[" "];
      glyph.forEach((row, r) => {
        [...row].forEach((px, c) => {
          if (px === "#") lit.add(`${x + c},${y0 + r}`);
        });
      });
      x += glyph[0].length + 1;
    }
  });

  const cells: Cell[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      cells.push({
        x,
        y,
        lit: lit.has(`${x},${y}`),
        // Deterministic pseudo-random scatter + slight left→right sweep
        delay: ((i * 37) % 97) * 7 + x * 14,
      });
    }
  }
  return { cols, rows, cells };
}

interface PixelWordmarkProps {
  /** One string per line of the wordmark. */
  lines: string[];
  /** CSS colour (token or literal) used when painting cells. */
  paintColor: string;
  className?: string;
}

export default function PixelWordmark({ lines, paintColor, className }: PixelWordmarkProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const colorRef = useRef(paintColor);
  const timers = useRef(new Map<Element, number>());
  const { cols, rows, cells } = useMemo(() => buildMatrix(lines), [lines]);

  useEffect(() => {
    colorRef.current = paintColor;
  }, [paintColor]);

  useEffect(() => {
    const map = timers.current;
    return () => {
      map.forEach((t) => window.clearTimeout(t));
      map.clear();
    };
  }, []);

  const paintAt = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const el = document.elementFromPoint(clientX, clientY);
    if (!svg || !(el instanceof SVGRectElement) || !svg.contains(el)) return;

    el.style.transition = "none";
    el.style.fill = colorRef.current;
    const prev = timers.current.get(el);
    if (prev) window.clearTimeout(prev);
    timers.current.set(
      el,
      window.setTimeout(() => {
        el.style.transition = "";
        el.style.fill = "";
        timers.current.delete(el);
      }, PAINT_HOLD_MS)
    );
  };

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      viewBox={`0 0 ${cols} ${rows}`}
      className={className}
      shapeRendering="crispEdges"
      onPointerMove={(e) => paintAt(e.clientX, e.clientY)}
      onPointerDown={(e) => paintAt(e.clientX, e.clientY)}
    >
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x + 0.08}
          y={c.y + 0.08}
          width={0.84}
          height={0.84}
          className={c.lit ? "gr-px gr-px-on" : "gr-px"}
          style={c.lit ? { animationDelay: `${c.delay}ms` } : undefined}
        />
      ))}
    </svg>
  );
}
