"use client";

/**
 * Geek Room — Mistral "Hold the Strings" Interactive Physics Graph
 *
 * Improvements:
 * - Dedicated top header block separated cleanly in flow so it NEVER overlaps floating nodes or dividers
 * - Unified split-complementary midnight slate card surfaces (.m-card-surface) with high-contrast white labels
 * - All 11 cards remain catchy and legible with crisp color accent markers
 * - Pure 60fps 2D spring + box-repulsion physics engine tethered via hairline SVG strings
 */

import { useEffect, useRef, useState } from "react";
import { stringNodes } from "@/lib/data/mistralHome";
import { PixelIcon } from "@/components/ui/MistralUI";
import { prefersReducedMotion } from "@/lib/animations/anime";

interface NodePhysics {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  w: number;
  h: number;
  side: "left" | "right";
  anchorX: number;
  anchorY: number;
}

export default function StringsSection() {
  const arenaRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const physicsRef = useRef<NodePhysics[]>([]);
  const dragRef = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const arena = arenaRef.current;
    const cards = cardRefs.current;
    const dots = dotRefs.current;
    if (!arena) return;

    if (isMobile || window.innerWidth < 768) {
      cards.forEach((el) => {
        if (el) el.style.transform = "";
      });
      dots.forEach((dot) => {
        if (dot) dot.classList.add("hidden");
      });
      return;
    }

    const reduced = prefersReducedMotion();
    let rafId = 0;

    const syncDOM = () => {
      const nodes = physicsRef.current;
      nodes.forEach((n, idx) => {
        const el = cardRefs.current[idx];
        const line = lineRefs.current[idx];
        const dot = dotRefs.current[idx];
        if (el) {
          el.style.transform = `translate3d(${(n.x - n.w / 2).toFixed(1)}px, ${(n.y - n.h / 2).toFixed(1)}px, 0)`;
        }
        if (dot) {
          dot.style.left = n.side === "left" ? "0px" : `${n.w}px`;
          dot.classList.remove("hidden");
        }
        if (line) {
          const edgeX = n.x + (n.side === "left" ? -n.w / 2 : n.w / 2);
          line.setAttribute("x1", String(n.anchorX));
          line.setAttribute("y1", String(n.anchorY));
          line.setAttribute("x2", String(edgeX.toFixed(1)));
          line.setAttribute("y2", String(n.y.toFixed(1)));
        }
      });
    };

    const layoutNodes = () => {
      const W = arena.clientWidth;
      const H = arena.clientHeight;
      if (!W || !H) return;

      const perRow = 3;
      const rows = Math.ceil(stringNodes.length / perRow);
      const topPad = 56;
      const botPad = 56;
      const rowStep = (H - topPad - botPad) / Math.max(rows - 1, 1);

      physicsRef.current = stringNodes.map((_, idx) => {
        const el = cardRefs.current[idx];
        const w = el?.offsetWidth || 190;
        const h = el?.offsetHeight || 50;

        const row = Math.floor(idx / perRow);
        const col = idx % perRow;
        const rowOffset = row % 2 === 1 ? 52 : -52;
        const spread = Math.min(275, (W - 240) / 2.2);
        const homeX = Math.max(
          w / 2 + 48,
          Math.min(W - w / 2 - 48, W / 2 + (col - 1) * spread + rowOffset)
        );
        const homeY = Math.max(
          h / 2 + 20,
          Math.min(H - h / 2 - 20, topPad + row * rowStep)
        );

        const side: "left" | "right" = homeX < W / 2 ? "left" : "right";
        const anchorX = side === "left" ? 0 : W;
        const anchorY = Math.max(28, Math.min(H - 28, homeY + (idx % 2 === 0 ? -32 : 32)));

        return {
          x: homeX,
          y: homeY,
          vx: 0,
          vy: 0,
          homeX,
          homeY,
          w,
          h,
          side,
          anchorX,
          anchorY,
        };
      });

      syncDOM();
    };

    layoutNodes();

    const step = () => {
      const nodes = physicsRef.current;
      const W = arena.clientWidth;
      const H = arena.clientHeight;
      const drag = dragRef.current;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (drag && drag.index === i) continue;

        a.vx += (a.homeX - a.x) * 0.02;
        a.vy += (a.homeY - a.y) * 0.02;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const overlapX = (a.w + b.w) / 2 + 16 - Math.abs(dx);
          const overlapY = (a.h + b.h) / 2 + 16 - Math.abs(dy);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapX < overlapY) {
              const push = (dx >= 0 ? 1 : -1) * overlapX * 0.038;
              a.vx -= push;
              b.vx += push;
            } else {
              const push = (dy >= 0 ? 1 : -1) * overlapY * 0.038;
              a.vy -= push;
              b.vy += push;
            }
          }
        }

        a.vx *= 0.87;
        a.vy *= 0.87;
        a.x = Math.max(a.w / 2 + 18, Math.min(W - a.w / 2 - 18, a.x + a.vx));
        a.y = Math.max(a.h / 2 + 18, Math.min(H - a.h / 2 - 18, a.y + a.vy));
      }

      syncDOM();
      if (!reduced) {
        rafId = requestAnimationFrame(step);
      }
    };

    if (!reduced) {
      rafId = requestAnimationFrame(step);
    }

    const ro = new ResizeObserver(layoutNodes);
    ro.observe(arena);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      cards.forEach((el) => {
        if (el) el.style.transform = "";
      });
    };
  }, [isMobile]);

  const handlePointerDown = (idx: number, e: React.PointerEvent<HTMLElement>) => {
    if (isMobile) return;
    const arena = arenaRef.current;
    const node = physicsRef.current[idx];
    if (!arena || !node) return;
    const rect = arena.getBoundingClientRect();
    dragRef.current = {
      index: idx,
      offsetX: node.x - (e.clientX - rect.left),
      offsetY: node.y - (e.clientY - rect.top),
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const arena = arenaRef.current;
    if (!drag || !arena) return;
    const node = physicsRef.current[drag.index];
    if (!node) return;

    const rect = arena.getBoundingClientRect();
    const nextX = e.clientX - rect.left + drag.offsetX;
    const nextY = e.clientY - rect.top + drag.offsetY;

    node.vx = (nextX - node.x) * 0.45;
    node.vy = (nextY - node.y) * 0.45;
    node.x = Math.max(node.w / 2 + 18, Math.min(arena.clientWidth - node.w / 2 - 18, nextX));
    node.y = Math.max(node.h / 2 + 18, Math.min(arena.clientHeight - node.h / 2 - 18, nextY));

    if (prefersReducedMotion()) {
      const el = cardRefs.current[drag.index];
      const line = lineRefs.current[drag.index];
      if (el) el.style.transform = `translate3d(${(node.x - node.w / 2).toFixed(1)}px, ${(node.y - node.h / 2).toFixed(1)}px, 0)`;
      if (line) {
        const edgeX = node.x + (node.side === "left" ? -node.w / 2 : node.w / 2);
        line.setAttribute("x2", String(edgeX.toFixed(1)));
        line.setAttribute("y2", String(node.y.toFixed(1)));
      }
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <section
      aria-label="Geek Room connected disciplines"
      className="relative z-10 border-y border-[var(--m-border)] bg-black select-none"
    >
      {/* Dedicated non-overlapping top header strip */}
      <div className="mistral-shell border-x border-[var(--m-border)] px-6 lg:px-10 pt-14 md:pt-20 pb-8 md:pb-10 text-center border-b">
        <h2 className="text-m-h2 mx-auto max-w-3xl text-white">
          Every skill connects when you build together across
        </h2>
      </div>

      {/* Separated Physics Arena Container — guaranteed zero overlap with heading */}
      <div
        ref={arenaRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="mistral-shell relative flex w-full flex-col items-center gap-3 px-4 py-10 md:block md:h-[29rem] md:overflow-hidden md:p-0 border-x border-[var(--m-border)]"
      >
        {/* SVG Hairline Tether Strings (desktop) */}
        {!isMobile && (
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full">
            {stringNodes.map((item, idx) => (
              <line
                key={item.id}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                stroke="var(--m-border-strong)"
                strokeWidth={1.2}
                strokeLinecap="round"
              />
            ))}
          </svg>
        )}

        {/* Catchy, High-Contrast Interactive Cards */}
        <div className="flex flex-wrap justify-center gap-3 md:contents">
          {stringNodes.map((item, idx) => {
            const fallbackAccent =
              idx % 3 === 0
                ? "var(--m-teal-bright)"
                : idx % 3 === 1
                ? "var(--m-yellow)"
                : "var(--m-orange)";
            const accentColor = item.accent ?? fallbackAccent;

            return (
              <article
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onPointerDown={(e) => handlePointerDown(idx, e)}
                style={{ borderLeftColor: accentColor }}
                className={`m-card-surface relative select-none rounded-lg border border-[var(--m-border-strong)] border-l-2 px-4 py-2.5 transition-colors hover:border-[var(--m-text-secondary)] md:absolute md:top-0 md:left-0 md:cursor-grab md:active:cursor-grabbing md:touch-none ${
                  item.highlighted
                    ? "text-white shadow-md"
                    : "text-[var(--m-text-secondary)]"
                }`}
              >
                <div className="flex items-center gap-2.5 whitespace-nowrap">
                  {item.highlighted && item.icon ? (
                    <PixelIcon
                      name={item.icon}
                      className="size-5 shrink-0"
                      style={{ color: accentColor }}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="size-2 shrink-0 rounded-xs"
                      style={{ backgroundColor: accentColor }}
                    />
                  )}
                  <p className="font-sans text-sm md:text-base font-semibold tracking-tight text-white">
                    {item.label}
                  </p>
                </div>

                {/* Tiny 4px string anchor dot on connecting edge */}
                <span
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className="hidden md:block absolute top-1/2 -translate-x-1/2 -translate-y-1/2 size-1.5 rounded-xs bg-[var(--m-teal-bright)]"
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
