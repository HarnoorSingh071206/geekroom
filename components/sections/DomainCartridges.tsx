"use client";

/**
 * Geek Room — Domain Cartridges
 *
 * Replaces the DomainMarquee strip under the hero (2026-12-05). The nine
 * domains are game cartridges in a rack; selecting one "inserts" it into a
 * retro screen that boots up with the domain's tagline, description and
 * skills (all from lib/data/domains.ts — verified content).
 *
 * - Lives inside the same `max-w-7xl` `border-white/60` frame as the hero.
 * - Cartridges are `aria-pressed` buttons; the screen is an `aria-live` region.
 * - Idle auto-cycle every 5s until the first user interaction, paused while
 *   hovered/focused, and disabled entirely under prefers-reduced-motion.
 * - Screen boot flicker + scanlines are CSS (`gr-screen-in`, `gr-scanlines`).
 */

import { useEffect, useRef, useState } from "react";
import { allDomains } from "@/lib/data/domains";
import { PixelIcon } from "@/components/ui/MistralUI";
import { prefersReducedMotion } from "@/lib/animations/anime";
import type { PixelIconName } from "@/lib/types";

/** Pixel icon per domain id (domains.ts stores Lucide names). */
const DOMAIN_ICONS: Record<string, PixelIconName> = {
  "web-dev": "globe",
  "ai-ml": "brain",
  dsa: "code",
  cybersec: "shield",
  design: "palette",
  "social-media": "share",
  evm: "calendar",
  content: "feather",
  outreach: "users",
};

const AUTO_CYCLE_MS = 5000;

export default function DomainCartridges() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const pausedRef = useRef(false);
  const domain = allDomains[index];
  const slot = String(index + 1).padStart(2, "0");

  useEffect(() => {
    if (!autoplay || prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      if (!pausedRef.current) setIndex((i) => (i + 1) % allDomains.length);
    }, AUTO_CYCLE_MS);
    return () => window.clearInterval(id);
  }, [autoplay]);

  const select = (i: number) => {
    setAutoplay(false);
    setIndex(i);
  };

  return (
    <section
      aria-labelledby="cartridges-heading"
      className="relative z-10 w-full px-3 sm:px-6"
    >
      <div
        className="mx-auto w-full max-w-7xl border-x border-white/60 font-pixel"
        onMouseEnter={() => (pausedRef.current = true)}
        onMouseLeave={() => (pausedRef.current = false)}
        onFocus={() => (pausedRef.current = true)}
        onBlur={() => (pausedRef.current = false)}
      >
        {/* Heading row */}
        <div className="flex flex-col gap-2 border-b border-white/20 px-4 sm:px-6 lg:px-10 py-8 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="cartridges-heading" className="text-[clamp(1.6rem,4vw,3rem)] font-semibold leading-none text-white">
            Pick a cartridge<span className="text-[var(--m-red)]">.</span>
          </h2>
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[var(--m-text-muted)]">
            {allDomains.length} domains · insert one to load it
          </p>
        </div>

        <div className="grid lg:grid-cols-[1.15fr_1fr]">
          {/* ── Screen ── */}
          <div className="border-b border-white/20 p-4 sm:p-6 lg:border-b-0 lg:border-r lg:p-10">
            <div className="relative overflow-hidden border border-white/60 bg-[var(--m-bg-primary)] shadow-[6px_6px_0_0_var(--m-red)]">
              {/* Screen title bar */}
              <div className="flex items-center justify-between border-b border-white/20 px-4 py-2 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[var(--m-text-muted)]">
                <span>
                  Slot {slot} · {domain.type === "tech" ? "Technical" : "Non-tech & creative"}
                </span>
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="gr-blink size-2" style={{ background: domain.color }} />
                  Loaded
                </span>
              </div>

              <div
                key={domain.id}
                aria-live="polite"
                className="gr-screen-in relative min-h-[300px] sm:min-h-[340px] p-5 sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <span
                    aria-hidden="true"
                    className="flex size-12 sm:size-14 shrink-0 items-center justify-center border border-white/20"
                    style={{ color: domain.color }}
                  >
                    <PixelIcon name={DOMAIN_ICONS[domain.id] ?? "spark"} className="size-7 sm:size-8" />
                  </span>
                  <div>
                    <h3 className="text-2xl sm:text-4xl font-bold leading-tight text-white">{domain.name}</h3>
                    <p className="mt-1 text-sm sm:text-base" style={{ color: domain.color }}>
                      &gt; {domain.tagline}
                    </p>
                  </div>
                </div>

                <p className="mt-5 max-w-xl font-sans text-sm sm:text-base leading-relaxed text-[var(--m-text-muted)]">
                  {domain.description}
                </p>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${domain.name} skills`}>
                  {domain.skills.map((skill, i) => (
                    <li
                      key={skill}
                      className="gr-chip-in border border-white/30 px-2.5 py-1 text-xs text-white"
                      style={{ animationDelay: `${180 + i * 70}ms` }}
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>

              {/* CRT scanlines */}
              <div aria-hidden="true" className="gr-scanlines pointer-events-none absolute inset-0" />
            </div>
          </div>

          {/* ── Cartridge rack ── */}
          <div className="p-4 sm:p-6 lg:p-10">
            <ul className="grid grid-cols-3 gap-3 sm:gap-4" aria-label="Domain cartridges">
              {allDomains.map((d, i) => {
                const inserted = i === index;
                return (
                  <li key={d.id}>
                    <button
                      type="button"
                      aria-pressed={inserted}
                      onClick={() => select(i)}
                      className={`gr-cart group relative flex aspect-[4/5] w-full flex-col border bg-[var(--m-bg-secondary)] text-left transition-[transform,border-color] duration-150 ${
                        inserted ? "border-white -translate-y-1.5" : "border-white/25 hover:-translate-y-1 hover:border-white/60"
                      }`}
                      style={inserted ? { boxShadow: `0 6px 0 0 ${d.color}` } : undefined}
                    >
                      {/* Cartridge notch + grip ridges */}
                      <span aria-hidden="true" className="flex h-4 sm:h-5 items-center justify-center gap-1 border-b border-white/15">
                        <span className="h-1 w-1 bg-white/30" />
                        <span className="h-1 w-1 bg-white/30" />
                        <span className="h-1 w-1 bg-white/30" />
                      </span>
                      {/* Label */}
                      <span className="m-2 sm:m-3 flex flex-1 flex-col justify-between border border-white/10 p-2 sm:p-3" style={{ background: `linear-gradient(180deg, ${d.color} 0 6px, transparent 6px)` }}>
                        <span className="pt-2 text-[10px] text-[var(--m-text-muted)]">{String(i + 1).padStart(2, "0")}</span>
                        <PixelIcon
                          name={DOMAIN_ICONS[d.id] ?? "spark"}
                          className="mx-auto size-6 sm:size-8 text-white/70 transition-colors group-hover:text-white"
                        />
                        <span className="text-[11px] sm:text-sm leading-tight text-white">{d.shortName}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
