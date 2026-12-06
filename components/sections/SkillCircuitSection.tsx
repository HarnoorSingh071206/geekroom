"use client";

/**
 * Geek Room — Skill Circuit ("Every skill connects when you build together")
 *
 * Replaces the draggable physics strings graph (StringsSection, kept on disk)
 * with a pixel circuit board that matches the Pixel Workshop hero:
 *
 * - Board: the 11 skills (`stringNodes`, lib/data/mistralHome.ts) are IC chips
 *   wired to a central "GR" core by chamfered PCB traces drawn in one SVG
 *   (viewBox 1200×640). Chips are HTML buttons positioned in the same
 *   coordinate space, so the traces plug straight into them.
 * - Scroll powers the board (desktop ≥ lg): the section is 220vh tall with a
 *   sticky 100svh stage. Power starts as the section scrolls into view; each
 *   trace then draws outward from the core
 *   (shortest first) and its chip lights up in its accent. The core counts
 *   `POWER 00/11` up to `LINKED`. Current then keeps flowing along lit traces.
 * - Connect two skills: tap or click any two chips to wire them together
 *   through the core. Their traces brighten and speed up, everything else
 *   dims, and the readout (aria-live) names the pair.
 * - Mobile/tablet (< lg): a vertical bus. Chips alternate left and right with
 *   stubs into a centre line that fills as the list scrolls through the
 *   viewport; each chip lights as the current reaches it.
 *
 * Scroll-driven updates write to the DOM through refs (data-lit, dashoffset),
 * so there is no React re-render per scroll frame. Styling lives in
 * app/globals.css (`.gr-pcb`, `.gr-ic`, `.gr-led`, `.gr-trace-*`).
 * Reduced motion: the board renders fully powered with no flowing current.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { stringNodes, skillCircuitCopy } from "@/lib/data/mistralHome";
import { PixelIcon } from "@/components/ui/MistralUI";
import { prefersReducedMotion } from "@/lib/animations/anime";

const VB_W = 1200;
const VB_H = 640;
const CORE = { x: 600, y: 320, hw: 90, hh: 58 };

type Pt = [number, number];
interface Slot {
  x: number;
  y: number;
  kind: "top" | "bottom" | "left" | "right";
  /** y of the horizontal run for 3-segment routes (staggered so traces never cross) */
  midY?: number;
}

/** Chip positions on the board, in viewBox units. Maps 1:1 onto stringNodes order. */
/** Top/bottom rows use two tiers (outer chips high/low, inner chips closer to the
 *  core) so neighbouring chips never share a row; midY values keep traces from crossing. */
const SLOTS: Slot[] = [
  { x: 150, y: 70, kind: "top", midY: 240 },
  { x: 390, y: 170, kind: "top", midY: 215 },
  { x: 600, y: 70, kind: "top" },
  { x: 810, y: 170, kind: "top", midY: 215 },
  { x: 1050, y: 70, kind: "top", midY: 240 },
  { x: 140, y: 320, kind: "left" },
  { x: 1060, y: 320, kind: "right" },
  { x: 150, y: 570, kind: "bottom", midY: 400 },
  { x: 390, y: 470, kind: "bottom", midY: 425 },
  { x: 810, y: 470, kind: "bottom", midY: 425 },
  { x: 1050, y: 570, kind: "bottom", midY: 400 },
];

/** Decorative dead-end traces (left half; mirrored to the right) for PCB texture. */
const DECO_LEFT: Pt[][] = [
  [[30, 170], [70, 170], [90, 190], [90, 235]],
  [[30, 470], [70, 470], [90, 450], [90, 405]],
  [[305, 560], [305, 605], [350, 605]],
];
const DECO: Pt[][] = [
  ...DECO_LEFT,
  ...DECO_LEFT.map((path) => path.map(([x, y]) => [VB_W - x, y] as Pt)),
];

function routePoints(slot: Slot): Pt[] {
  if (slot.kind === "left") return [[CORE.x - CORE.hw, CORE.y], [slot.x, slot.y]];
  if (slot.kind === "right") return [[CORE.x + CORE.hw, CORE.y], [slot.x, slot.y]];
  const sy = slot.kind === "top" ? CORE.y - CORE.hh : CORE.y + CORE.hh;
  if (slot.midY === undefined) return [[slot.x, sy], [slot.x, slot.y]];
  const sx = CORE.x + (slot.x - CORE.x) * 0.16;
  return [[sx, sy], [sx, slot.midY], [slot.x, slot.midY], [slot.x, slot.y]];
}

/** Polyline → SVG path with 45° chamfered corners (PCB-style bends). */
function chamferPath(pts: Pt[], r = 16): string {
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const [nx, ny] = pts[i + 1];
    const l1 = Math.hypot(cx - px, cy - py);
    const l2 = Math.hypot(nx - cx, ny - cy);
    const rr = Math.min(r, l1 / 2, l2 / 2);
    d += ` L ${cx - ((cx - px) / l1) * rr} ${cy - ((cy - py) / l1) * rr}`;
    d += ` L ${cx + ((nx - cx) / l2) * rr} ${cy + ((ny - cy) / l2) * rr}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L ${lx} ${ly}`;
}

const polyLength = (pts: Pt[]) =>
  pts.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - pts[i][0], y - pts[i][1]), 0);

const ROUTES = SLOTS.map(routePoints);
const PATHS = ROUTES.map((pts) => chamferPath(pts));
/** Slot indices ordered by trace length: power reaches the nearest chips first. */
const POWER_ORDER = ROUTES.map((pts, i) => ({ i, len: polyLength(pts) }))
  .sort((a, b) => a.len - b.len)
  .map((r) => r.i);

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const pad2 = (n: number) => String(n).padStart(2, "0");

const FALLBACK_ACCENTS = ["var(--m-teal-bright)", "var(--m-yellow)", "var(--m-orange)"];
const accentFor = (idx: number) => stringNodes[idx]?.accent ?? FALLBACK_ACCENTS[idx % 3];

export default function SkillCircuitSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const mobileListRef = useRef<HTMLOListElement>(null);
  const traceRefs = useRef<(SVGGElement | null)[]>([]);
  const drawRefs = useRef<(SVGPathElement | null)[]>([]);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const busFillRef = useRef<HTMLSpanElement>(null);
  const coreStatusRef = useRef<HTMLSpanElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);

  const [selected, setSelected] = useState<number[]>([]);

  const deskCount = Math.min(stringNodes.length, SLOTS.length);
  const total = stringNodes.length;

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    let raf = 0;

    const apply = () => {
      raf = 0;
      const vh = window.innerHeight;
      const desktop = mqDesktop.matches;
      let p = 1;
      if (!reduced) {
        if (desktop && sectionRef.current) {
          const r = sectionRef.current.getBoundingClientRect();
          // Power starts while the section scrolls into view (top at 45% of the
          // viewport) and completes at 75% of the sticky travel, leaving a dwell
          const lead = vh * 0.45;
          const span = (r.height - vh + lead) * 0.75;
          p = span > 0 ? clamp01((lead - r.top) / span) : 1;
        } else if (!desktop && mobileListRef.current) {
          const r = mobileListRef.current.getBoundingClientRect();
          p = clamp01((vh * 0.7 - r.top) / Math.max(1, r.height));
        }
      }

      // Desktop board
      let deskLit = 0;
      POWER_ORDER.forEach((slotIdx, order) => {
        if (slotIdx >= deskCount) return;
        const start = (order / deskCount) * 0.82;
        const local = clamp01((p - start) / 0.18);
        const lit = local >= 1;
        if (lit) deskLit++;
        const draw = drawRefs.current[slotIdx];
        if (draw) draw.style.strokeDashoffset = String(1 - local);
        traceRefs.current[slotIdx]?.setAttribute("data-lit", String(lit));
        chipRefs.current[slotIdx]?.setAttribute("data-lit", String(lit));
      });

      // Mobile bus
      let mobLit = 0;
      rowRefs.current.forEach((row, i) => {
        const lit = p >= (i + 0.5) / total;
        if (lit) mobLit++;
        row?.setAttribute("data-lit", String(lit));
        row?.querySelector(".gr-ic")?.setAttribute("data-lit", String(lit));
      });
      if (busFillRef.current) busFillRef.current.style.transform = `scaleY(${p})`;

      const lit = desktop ? deskLit : mobLit;
      const count = desktop ? deskCount : total;
      const allLit = lit >= count;
      if (coreStatusRef.current) {
        coreStatusRef.current.textContent = allLit ? "LINKED" : `POWER ${pad2(lit)}/${pad2(count)}`;
      }
      if (progressTextRef.current) {
        progressTextRef.current.textContent = allLit
          ? `> ${skillCircuitCopy.linkedHint}`
          : `> ${skillCircuitCopy.poweringHint} · ${pad2(lit)}/${pad2(count)}`;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    mqDesktop.addEventListener("change", schedule);
    schedule();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mqDesktop.removeEventListener("change", schedule);
    };
  }, [deskCount, total]);

  const handlePick = (idx: number) => {
    setSelected((prev) => {
      if (prev.length === 1) return prev[0] === idx ? [] : [prev[0], idx];
      return [idx];
    });
  };

  const activeSet = new Set(selected);
  const anySelected = selected.length > 0;
  const stateOf = (idx: number) => ({
    "data-active": activeSet.has(idx),
    "data-dim": anySelected && !activeSet.has(idx),
  });

  const selectionText =
    selected.length === 2
      ? `> link: ${stringNodes[selected[0]].label} ⇄ ${stringNodes[selected[1]].label} · build together`
      : selected.length === 1
      ? `> ${stringNodes[selected[0]].label} selected · ${skillCircuitCopy.pickSecondHint}`
      : "";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="skill-circuit-heading"
      className="relative z-10 px-3 sm:px-6 lg:h-[220vh]"
    >
      <div className="gr-pcb mx-auto flex w-full max-w-7xl flex-col border-x border-white/60 lg:sticky lg:top-0 lg:h-[100svh] lg:pb-24">
        {/* Header */}
        <div className="px-4 pt-14 pb-6 text-center sm:px-8 lg:pt-24 lg:pb-4">
          <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] sm:text-sm">
            {skillCircuitCopy.kicker}
          </p>
          <h2
            id="skill-circuit-heading"
            className="mx-auto mt-3 max-w-5xl font-pixel text-[clamp(1.6rem,3vw,2.6rem)] leading-tight text-white"
          >
            {skillCircuitCopy.heading}
          </h2>
        </div>

        {/* ── Desktop board (≥ lg) ── */}
        <div className="relative hidden w-full flex-1 items-center justify-center px-6 lg:flex">
          <div
            className="@container relative aspect-[15/8]"
            style={{ width: "min(100%, calc((100svh - 330px) * 1.875))" }}
          >
            <svg
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              className="absolute inset-0 size-full"
              fill="none"
              aria-hidden="true"
            >
              {DECO.map((pts, i) => {
                const [ex, ey] = pts[pts.length - 1];
                return (
                  <g key={`deco-${i}`} stroke="var(--m-border)" strokeWidth={2}>
                    <path d={chamferPath(pts, 10)} />
                    <rect x={ex - 4} y={ey - 4} width={8} height={8} fill="var(--m-bg-primary)" />
                  </g>
                );
              })}

              {SLOTS.slice(0, deskCount).map((slot, i) => {
                const pts = ROUTES[i];
                const via = pts.length === 4 ? pts[1] : null;
                return (
                  <g
                    key={stringNodes[i].id}
                    ref={(el) => {
                      traceRefs.current[i] = el;
                    }}
                    className="gr-trace-group"
                    style={{ "--chip-accent": accentFor(i) } as CSSProperties}
                    {...stateOf(i)}
                  >
                    <path d={PATHS[i]} stroke="var(--m-border-strong)" strokeWidth={2} opacity={0.55} />
                    <path
                      ref={(el) => {
                        drawRefs.current[i] = el;
                      }}
                      className="gr-trace-draw"
                      d={PATHS[i]}
                      stroke="var(--chip-accent)"
                      strokeWidth={2.5}
                      pathLength={1}
                      strokeDasharray={1}
                      strokeDashoffset={1}
                    />
                    <path
                      className="gr-trace-flow"
                      d={PATHS[i]}
                      stroke="var(--m-text-primary)"
                      strokeWidth={4}
                      pathLength={1}
                    />
                    {via && (
                      <rect
                        x={via[0] - 5}
                        y={via[1] - 5}
                        width={10}
                        height={10}
                        fill="var(--m-bg-primary)"
                        stroke="var(--chip-accent)"
                        strokeWidth={2}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* GR core */}
            <div
              aria-hidden="true"
              data-lit="true"
              className="gr-ic absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center"
              style={
                {
                  left: `${(CORE.x / VB_W) * 100}%`,
                  top: `${(CORE.y / VB_H) * 100}%`,
                  width: `${((CORE.hw * 2) / VB_W) * 100}%`,
                  height: `${((CORE.hh * 2) / VB_H) * 100}%`,
                  "--chip-accent": "var(--m-red)",
                } as CSSProperties
              }
            >
              <span className="font-pixel text-[clamp(18px,3.4cqw,40px)] leading-none text-white">GR</span>
              <span
                ref={coreStatusRef}
                className="mt-[0.5cqw] font-pixel text-[clamp(8px,0.85cqw,10px)] tracking-widest text-[var(--m-text-muted)]"
              >
                POWER 00/{pad2(deskCount)}
              </span>
            </div>

            {/* Skill chips */}
            {SLOTS.slice(0, deskCount).map((slot, i) => {
              const item = stringNodes[i];
              const accent = accentFor(i);
              return (
                <button
                  key={item.id}
                  type="button"
                  ref={(el) => {
                    chipRefs.current[i] = el;
                  }}
                  onClick={() => handlePick(i)}
                  aria-pressed={activeSet.has(i)}
                  {...stateOf(i)}
                  className="gr-ic absolute flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-[clamp(5px,0.7cqw,8px)] whitespace-nowrap px-[clamp(6px,1cqw,12px)] py-[clamp(5px,0.75cqw,9px)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--m-bg-primary)]"
                  style={
                    {
                      left: `${(slot.x / VB_W) * 100}%`,
                      top: `${(slot.y / VB_H) * 100}%`,
                      "--chip-accent": accent,
                    } as CSSProperties
                  }
                >
                  <span aria-hidden="true" className="gr-led size-2 shrink-0" />
                  {item.icon && (
                    <PixelIcon
                      name={item.icon}
                      className="size-[clamp(12px,1.35cqw,16px)] shrink-0"
                      style={{ color: accent }}
                    />
                  )}
                  <span className="font-sans text-[clamp(10px,1.2cqw,14px)] font-semibold tracking-tight text-white">
                    {item.label}
                  </span>
                  <span aria-hidden="true" className="hidden font-pixel text-[10px] text-[var(--m-text-muted)] @[1000px]:inline">
                    U{pad2(i + 1)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Mobile / tablet vertical bus (< lg) ── */}
        <div className="px-4 pb-6 sm:px-8 lg:hidden">
          <div
            aria-hidden="true"
            data-lit="true"
            className="gr-ic relative mx-auto flex w-40 flex-col items-center py-3"
            style={{ "--chip-accent": "var(--m-red)" } as CSSProperties}
          >
            <span className="font-pixel text-3xl leading-none text-white">GR</span>
            <span className="mt-1 font-pixel text-[10px] tracking-widest text-[var(--m-text-muted)]">CORE</span>
          </div>

          <ol ref={mobileListRef} className="relative mx-auto mt-2 max-w-xl space-y-4 pt-6">
            <span aria-hidden="true" className="absolute top-0 bottom-0 left-1/2 w-[2px] -translate-x-1/2 bg-[var(--m-border)]" />
            <span
              ref={busFillRef}
              aria-hidden="true"
              className="absolute top-0 bottom-0 left-1/2 w-[2px] -translate-x-1/2 origin-top bg-[var(--m-teal-bright)] shadow-[0_0_8px_var(--m-teal-bright)]"
              style={{ transform: "scaleY(0)" }}
            />
            {stringNodes.map((item, i) => {
              const left = i % 2 === 0;
              const accent = accentFor(i);
              return (
                <li
                  key={item.id}
                  ref={(el) => {
                    rowRefs.current[i] = el;
                  }}
                  className={`group relative flex ${left ? "justify-start" : "justify-end"}`}
                  style={{ "--chip-accent": accent } as CSSProperties}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-1/2 h-[2px] bg-[var(--m-border-strong)] group-data-[lit=true]:bg-[var(--chip-accent)] ${
                      left ? "right-1/2 left-[46%]" : "right-[46%] left-1/2"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => handlePick(i)}
                    aria-pressed={activeSet.has(i)}
                    {...stateOf(i)}
                    style={{ "--chip-accent": accent } as CSSProperties}
                    className="gr-ic relative z-10 flex min-h-11 w-[46%] cursor-pointer items-center gap-2 px-2.5 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
                  >
                    <span aria-hidden="true" className="gr-led size-2 shrink-0" />
                    {item.icon && (
                      <PixelIcon name={item.icon} className="size-4 shrink-0" style={{ color: accent }} />
                    )}
                    <span className="font-sans text-xs leading-tight font-semibold text-white sm:text-sm">
                      {item.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Readout terminal */}
        <p className="px-4 pb-14 text-center font-pixel text-[11px] tracking-wide text-[var(--m-text-muted)] sm:text-xs lg:pb-0">
          <span ref={progressTextRef} aria-hidden="true" className={anySelected ? "hidden" : undefined}>
            {`> ${skillCircuitCopy.poweringHint}`}
          </span>
          <span aria-live="polite" className="text-[var(--m-text-primary)]">
            {selectionText}
          </span>
          <span aria-hidden="true" className="gr-blink ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] bg-[var(--m-red)]" />
        </p>
      </div>
    </section>
  );
}
