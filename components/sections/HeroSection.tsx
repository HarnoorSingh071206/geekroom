"use client";

/**
 * Geek Room — Pixel Workshop Hero
 *
 * A retro-computing "boot screen" for the society:
 * - Framed `max-w-7xl` box with `border-white/60` side rails that run from the
 *   very top of the viewport and meet the header's edges.
 * - Centrepiece: "GEEK ROOM" drawn as a paintable dot-matrix (PixelWordmark).
 *   Hover (desktop) or tap (touch) paints pixels in the selected colour.
 * - A game-style "hotbar" of the nine domains (lib/data/domains.ts). Selecting
 *   a slot recolours the wordmark and sets the paint colour.
 * - Chunky hard-shadow pixel CTAs.
 *
 * Previous Mistral-style hero (rails, corner squares, grapple claw, HeroCanvas
 * backdrop) was replaced by this design on 2026-12-05. HeroCanvas.tsx and
 * LogoScene.tsx are preserved but not rendered.
 *
 * Motion: CSS only (gr-px-in, gr-blink, gr-press); all disabled under
 * prefers-reduced-motion in app/globals.css.
 */

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import PixelWordmark from "@/components/sections/PixelWordmark";
import { PixelIcon } from "@/components/ui/MistralUI";
import { allDomains } from "@/lib/data/domains";
import { prefersReducedMotion } from "@/lib/animations/anime";

const WORDMARK_SINGLE = ["GEEK ROOM"];
const WORDMARK_STACKED = ["GEEK", "ROOM"];
const DEFAULT_PAINT = "var(--m-red)";

export default function HeroSection() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = allDomains.find((d) => d.id === activeId) ?? null;
  const paintColor = active?.color ?? DEFAULT_PAINT;

  const handleScrollExplore = () => {
    const target = document.getElementById("explore");
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  return (
    <section
      aria-label="Geek Room introduction"
      className="relative -mt-20 flex min-h-[100svh] w-full flex-col px-3 sm:px-6"
    >
      {/* ── Frame: side rails touch the header and run to the top ── */}
      <div className="gr-pixel-grid relative mx-auto flex w-full max-w-7xl flex-1 flex-col border-x border-white/60 pt-16 sm:pt-[72px] md:pt-20 font-pixel">
        {/* Centre stage */}
        <div className="relative flex flex-1 flex-col items-center justify-center px-4 sm:px-8 lg:px-12 py-10 text-center">
          <h1 className="sr-only">
            Geek Room GTBIT — Student-led technology society established in 2024 across nine technical and non-technical domains.
          </h1>

          <div
            className="w-full"
            style={active ? ({ "--px-on": active.color } as CSSProperties) : undefined}
          >
            <PixelWordmark
              lines={WORDMARK_SINGLE}
              paintColor={paintColor}
              className="hidden md:block w-full h-auto touch-pan-y cursor-crosshair"
            />
            <PixelWordmark
              lines={WORDMARK_STACKED}
              paintColor={paintColor}
              className="md:hidden mx-auto w-full max-w-md h-auto touch-pan-y"
            />
          </div>

          <p
            aria-hidden="true"
            className="mt-6 sm:mt-8 text-[clamp(1.35rem,3.4vw,2.75rem)] font-semibold leading-tight text-white"
          >
            is <span className="text-[var(--m-red)]">GTBIT</span>&rsquo;s builder collective
            <span className="gr-blink ml-1 inline-block h-[0.8em] w-[0.45em] translate-y-[0.08em] bg-[var(--m-red)]" />
          </p>

          <p className="mt-4 max-w-3xl text-[15px] sm:text-lg tracking-wide leading-relaxed text-[var(--m-text-muted)]">
            Established in 2024 at Guru Tegh Bahadur Institute of Technology. Nine active technical
            and creative domains building software, intelligent systems, and community on campus.
          </p>

          {/* Pixel CTAs — hard offset shadows that "press" on hover */}
          <div className="mt-8 flex w-full flex-col sm:w-auto sm:flex-row items-stretch sm:items-center justify-center gap-4">
            <Link
              href="/join"
              className="gr-press inline-flex min-h-12 items-center justify-center gap-2 bg-white px-6 text-sm font-bold uppercase tracking-wider text-black shadow-[4px_4px_0_0_var(--m-red)]"
            >
              Join Geek Room
              <PixelIcon name="arrowRight" className="size-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleScrollExplore}
              className="gr-press inline-flex min-h-12 items-center justify-center gap-2 border border-white/60 bg-[var(--m-bg-primary)] px-6 text-sm font-semibold uppercase tracking-wider text-white shadow-[4px_4px_0_0_var(--m-red)]"
            >
              Explore all {allDomains.length} domains
              <PixelIcon name="arrowRight" className="size-3.5 text-[var(--m-red)]" />
            </button>
          </div>

          <p className="mt-6 text-[11px] uppercase tracking-[0.2em] text-[var(--m-text-muted)]">
            <span className="hidden md:inline">Hover the pixels to paint</span>
            <span className="md:hidden">Tap the pixels to paint</span>
            {" · "}pick a domain below
          </p>
        </div>

        {/* Domain hotbar — selecting a slot recolours the wordmark */}
        <div
          role="group"
          aria-label="Pick a domain colour for the pixel wordmark"
          className="no-scrollbar flex snap-x overflow-x-auto border-t border-white/60 md:grid md:grid-cols-9 md:overflow-visible"
        >
          {allDomains.map((d, i) => {
            const selected = d.id === activeId;
            return (
              <button
                key={d.id}
                type="button"
                aria-pressed={selected}
                aria-label={`${d.name} colour`}
                onClick={() => setActiveId(selected ? null : d.id)}
                className={`relative flex min-h-14 shrink-0 snap-start items-center gap-2 border-r border-white/20 px-3 text-left transition-colors last:border-r-0 hover:bg-white/[0.06] focus-visible:z-10 ${
                  selected ? "bg-white/[0.08]" : ""
                }`}
                style={selected ? { boxShadow: `inset 0 -3px 0 0 ${d.color}` } : undefined}
              >
                <span className="text-[10px] text-[var(--m-text-muted)]">{i + 1}</span>
                <span aria-hidden="true" className="size-2.5 shrink-0" style={{ background: d.color }} />
                <span className="whitespace-nowrap text-xs lg:text-sm text-white">{d.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scroll anchor target */}
      <div id="explore" className="h-0 scroll-mt-20" />
    </section>
  );
}
