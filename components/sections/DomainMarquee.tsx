"use client";

/**
 * Geek Room — Mistral-style Architectural Square Domain Marquee
 *
 * Monochrome grey tiles at rest (no gradients or accent colors).
 * On hover, each tile reveals its domain accent color and jumps slightly upward.
 */

import { useEffect, useRef } from "react";
import { marqueeTiles } from "@/lib/data/mistralHome";
import { PixelIcon } from "@/components/ui/MistralUI";
import { prefersReducedMotion } from "@/lib/animations/anime";

export default function DomainMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({
    offset: 0,
    velocity: 0.75,
    targetVelocity: 0.75,
    isHover: false,
    isDragging: false,
    lastX: 0,
    dragDelta: 0,
  });

  useEffect(() => {
    const track = trackRef.current;
    if (!track || prefersReducedMotion()) return;

    let rafId = 0;
    const st = stateRef.current;

    const tick = () => {
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (st.isDragging) {
          st.offset -= st.dragDelta;
          st.dragDelta *= 0.85;
        } else {
          const target = st.isHover ? 0 : st.targetVelocity;
          st.velocity += (target - st.velocity) * 0.06;
          st.offset += st.velocity;
        }

        if (st.offset >= halfWidth) st.offset -= halfWidth;
        if (st.offset < 0) st.offset += halfWidth;

        track.style.transform = `translate3d(-${st.offset.toFixed(2)}px, 0, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const items = [...marqueeTiles, ...marqueeTiles];

  return (
    <section
      aria-label="Geek Room domains strip"
      className="relative z-10 w-full overflow-x-clip px-3 sm:px-6 bg-black select-none touch-pan-y"
      onMouseEnter={() => {
        stateRef.current.isHover = true;
      }}
      onMouseLeave={() => {
        stateRef.current.isHover = false;
        stateRef.current.isDragging = false;
      }}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") return;
        stateRef.current.isDragging = true;
        stateRef.current.lastX = e.clientX;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!stateRef.current.isDragging) return;
        const dx = e.clientX - stateRef.current.lastX;
        stateRef.current.lastX = e.clientX;
        stateRef.current.dragDelta = dx;
      }}
      onPointerUp={() => {
        stateRef.current.isDragging = false;
      }}
    >
      {/* max-w-7xl frame continuing the hero's border-white/60 side rails */}
      <div className="mx-auto w-full max-w-7xl overflow-x-clip border-x border-white/60 py-4">
      <div
        ref={trackRef}
        className="flex w-max cursor-grab active:cursor-grabbing will-change-transform"
      >
        {items.map((tile, idx) => (
          <div
            key={`${tile.id}-${idx}`}
            style={{ "--tile-accent": tile.accent } as React.CSSProperties}
            className="m-marquee-tile group relative flex size-44 sm:size-52 md:size-60 shrink-0 flex-col justify-between border-y border-r border-[#26272e] p-5 md:p-6 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-safe:hover:-translate-y-3 hover:z-20"
          >
            {/* Accent top border reveal (only on hover) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ backgroundColor: tile.accent }}
            />

            {/* Corner intersection dot */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[2px] -right-[2px] size-1 bg-[#3a3d4a] group-hover:bg-white transition-colors"
            />

            <div className="flex items-center justify-between font-mono text-xs font-semibold uppercase tracking-widest">
              <span className="text-[#6d717e] transition-colors duration-300 group-hover:text-[var(--m-text-secondary)]">
                {tile.index}
              </span>
              <span className="m-marquee-tile-cat">{tile.category}</span>
            </div>

            <div className="my-auto flex items-center justify-center">
              <div className="m-marquee-tile-icon flex size-14 md:size-16 items-center justify-center rounded-xl border motion-safe:group-hover:scale-110">
                <PixelIcon name={tile.icon} className="size-7 md:size-8" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <p className="font-sans text-base md:text-lg font-semibold text-[#9ca0ad] transition-colors duration-300 group-hover:text-white">
                {tile.name}
              </p>
              <span
                aria-hidden="true"
                className="m-marquee-tile-dot size-2.5 shrink-0 rounded-xs"
              />
            </div>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}
