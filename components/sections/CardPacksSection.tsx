"use client";

/**
 * Geek Room — Builder Card Packs ("All 9 GTBIT Domains & Culture")
 *
 * Replaces the Razorpay-style stacking deck (StickyPillarsSection, kept on disk)
 * with a collectible-card take on the same content (`razorpayPillars`):
 *
 * - Each pillar is a pixel "booster pack" (index, heading, badge, subtitle,
 *   CTA and, for Creative, its filter tabs).
 * - Each sub-item (9 domains + workshops + chapter facts) is a holographic
 *   card: number, type, pixel art (VISUAL_ICON_MAP), title, description and
 *   its original link.
 * - When a pack scrolls into view (IntersectionObserver) it opens: the tear
 *   strip flies off and the cards fly out and flip face-up into a fanned hand
 *   (≥ lg) or a swipe row (< lg). Nothing pins the page.
 * - Hovering a card lifts it, tilts it in 3D toward the cursor (mouse only)
 *   and moves a holographic sheen with the pointer.
 * - A sticky HUD counts collected cards: `COLLECTED nn/17` → `FULL SET`.
 * - "With Geek Room, you can:" tabs jump to each pack.
 *
 * Styles: `.gr-pack*`, `.gr-hand`, `.gr-card*`, `.gr-sheen` in app/globals.css.
 * Reduced motion: packs render open and cards face-up, with no fly-in or tilt.
 */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { razorpayPillars, cardPacksCopy } from "@/lib/data/mistralHome";
import type { PillarSubCard, RazorpayPillarItem } from "@/lib/types";
import { PixelIcon } from "@/components/ui/MistralUI";
import { VISUAL_ICON_MAP } from "@/components/sections/PillarCardVisual";
import { prefersReducedMotion } from "@/lib/animations/anime";

const TOTAL_CARDS = razorpayPillars.reduce((sum, p) => sum + p.cards.length, 0);
const pad2 = (n: number) => String(n).padStart(2, "0");

function handleTilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
  el.style.setProperty("--rx", `${((0.5 - py) * 14).toFixed(2)}deg`);
  el.style.setProperty("--ry", `${((px - 0.5) * 18).toFixed(2)}deg`);
  el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
  el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
}

function resetTilt(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.removeProperty("--rx");
  el.style.removeProperty("--ry");
}

function BuilderCard({
  item,
  index,
  count,
  typeLabel,
  packAccent,
  dimmed,
}: {
  item: PillarSubCard;
  index: number;
  count: number;
  typeLabel: string;
  packAccent: string;
  dimmed: boolean;
}) {
  const meta = VISUAL_ICON_MAP[item.visual];
  const c = (count - 1) / 2;
  const style = {
    "--card-accent": item.accent,
    "--i": index,
    "--fr": `${((index - c) * 5).toFixed(1)}deg`,
    "--fy": `${(Math.abs(index - c) ** 2 * 6).toFixed(1)}px`,
  } as CSSProperties;

  return (
    <article
      className="gr-card w-[232px] snap-center lg:[&:not(:first-child)]:-ml-14"
      style={style}
      data-dim={dimmed}
      aria-labelledby={`card-${item.id}`}
      onPointerMove={handleTilt}
      onPointerLeave={resetTilt}
    >
      <div className="gr-card-tilt">
        {/* Front */}
        <div className="gr-card-face relative flex min-h-[330px] flex-col overflow-hidden border-2 border-[var(--card-accent)] bg-[var(--m-bg-secondary)] p-3 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.9)]">
          <div className="flex items-center justify-between font-pixel text-[11px] tracking-wider">
            <span style={{ color: "var(--card-accent)" }}>#{item.tag}</span>
            <span className="border border-[var(--m-border-strong)] px-1.5 py-0.5 text-[var(--m-text-muted)] uppercase">
              {typeLabel}
            </span>
          </div>

          {/* Pixel art window */}
          <div
            aria-hidden="true"
            className="relative mt-2 flex h-[118px] items-center justify-center border border-[var(--m-border-strong)] bg-[var(--m-bg-primary)]"
            style={{
              backgroundImage:
                "linear-gradient(var(--m-border) 1px, transparent 1px), linear-gradient(90deg, var(--m-border) 1px, transparent 1px)",
              backgroundSize: "12px 12px",
            }}
          >
            <PixelIcon name={meta.icon} className="size-14" style={{ color: "var(--card-accent)" }} />
            <span className="absolute right-2 bottom-1 font-pixel text-lg opacity-70" style={{ color: "var(--card-accent)" }}>
              {meta.code}
            </span>
          </div>

          <h4 id={`card-${item.id}`} className="mt-3 font-pixel text-lg leading-tight text-white">
            {item.title}
          </h4>
          <p className="mt-1.5 flex-1 text-sm leading-snug text-[var(--m-text-secondary)]">{item.description}</p>

          <Link
            href={item.primaryCtaHref}
            className="mt-3 inline-flex items-center gap-1.5 self-start border-t border-[var(--m-border)] pt-2 font-pixel text-xs text-white transition-colors hover:text-[var(--card-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--card-accent)]"
          >
            {item.primaryCtaLabel}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>

          <span aria-hidden="true" className="gr-sheen" />
        </div>

        {/* Back (visible while the card flips out of the pack) */}
        <div
          aria-hidden="true"
          className="gr-card-face gr-card-back flex flex-col items-center justify-center border-2"
          style={{ borderColor: packAccent }}
        >
          <span className="font-pixel text-5xl leading-none" style={{ color: packAccent }}>
            GR
          </span>
          <span className="mt-2 font-pixel text-[10px] tracking-[0.3em] text-[var(--m-text-muted)]">GEEK ROOM</span>
        </div>
      </div>
    </article>
  );
}

function Pack({
  pillar,
  dealt,
  packRef,
}: {
  pillar: RazorpayPillarItem;
  dealt: boolean;
  packRef: (el: HTMLElement | null) => void;
}) {
  const [filter, setFilter] = useState(pillar.filterTabs?.[0] ?? null);
  const allTab = pillar.filterTabs?.[0];

  return (
    <section
      ref={packRef}
      id={pillar.id}
      aria-labelledby={`${pillar.id}-heading`}
      data-dealt={dealt}
      className="grid scroll-mt-32 items-center gap-6 xl:grid-cols-[264px_1fr] xl:gap-10"
    >
      {/* Booster pack */}
      <div className="gr-pack relative" style={{ "--pack-accent": pillar.accent } as CSSProperties}>
        <div aria-hidden="true" className="gr-pack-crimp gr-pack-tear" />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <span className="font-pixel text-4xl leading-none" style={{ color: pillar.accent }}>
              {pillar.index}
            </span>
            {pillar.badge && (
              <span className="border border-[var(--m-border-strong)] px-2 py-1 font-pixel text-[10px] tracking-widest text-[var(--m-text-secondary)] uppercase">
                {pillar.badge}
              </span>
            )}
          </div>
          <h3 id={`${pillar.id}-heading`} className="mt-3 font-pixel text-2xl leading-tight text-white">
            {pillar.heading}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-[var(--m-text-muted)]">{pillar.subtitle}</p>

          {pillar.filterTabs && (
            <div role="group" aria-label={`Filter ${pillar.heading} cards`} className="mt-4 flex flex-wrap gap-1.5">
              {pillar.filterTabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={filter === tab}
                  onClick={() => setFilter(tab)}
                  className={`cursor-pointer border px-2 py-1 font-pixel text-[10px] transition-colors ${
                    filter === tab
                      ? "border-[var(--pack-accent)] bg-[var(--pack-accent)] text-[var(--m-bg-primary)]"
                      : "border-[var(--m-border-strong)] text-[var(--m-text-muted)] hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-[var(--m-border)] pt-3">
            <span className="font-pixel text-[10px] tracking-widest text-[var(--m-text-muted)]">
              {pad2(pillar.cards.length)} CARDS
            </span>
            <Link
              href={pillar.ctaHref}
              className="inline-flex items-center gap-1.5 font-pixel text-xs text-white transition-colors hover:text-[var(--pack-accent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pack-accent)]"
            >
              {pillar.ctaLabel}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="gr-pack-crimp" />
      </div>

      {/* Hand of cards */}
      <div className="gr-hand no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-8 lg:mx-0 lg:justify-center lg:gap-0 lg:overflow-visible lg:px-0">
        {pillar.cards.map((card, i) => (
          <BuilderCard
            key={card.id}
            item={card}
            index={i}
            count={pillar.cards.length}
            typeLabel={pillar.shortLabel}
            packAccent={pillar.accent}
            dimmed={Boolean(filter && filter !== allTab && card.categoryGroup !== filter)}
          />
        ))}
      </div>
    </section>
  );
}

export default function CardPacksSection() {
  const packRefs = useRef<(HTMLElement | null)[]>([]);
  const [dealt, setDealt] = useState<boolean[]>(() => razorpayPillars.map(() => false));

  useEffect(() => {
    const openAll = () => setDealt(razorpayPillars.map(() => true));
    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(openAll);
      return () => cancelAnimationFrame(id);
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = packRefs.current.indexOf(entry.target as HTMLElement);
          if (idx < 0) return;
          // Opened packs stay opened (collected)
          setDealt((prev) => (prev[idx] ? prev : prev.map((v, i) => (i === idx ? true : v))));
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.3 }
    );
    packRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const collected = razorpayPillars.reduce((sum, p, i) => sum + (dealt[i] ? p.cards.length : 0), 0);
  const fullSet = collected >= TOTAL_CARDS;

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section aria-labelledby="card-packs-heading" className="relative z-10 px-3 sm:px-6">
      <div className="gr-pcb mx-auto w-full max-w-7xl border-x border-white/60 px-4 pt-16 pb-24 sm:px-8 lg:px-12 lg:pt-24">
        {/* Header */}
        <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] uppercase sm:text-sm">{cardPacksCopy.kicker}</p>
        <h2
          id="card-packs-heading"
          className="mt-3 max-w-4xl font-pixel text-[clamp(1.75rem,3.6vw,3rem)] leading-tight text-white"
        >
          {cardPacksCopy.headingLead}{" "}
          <span className="text-[var(--m-teal-bright)]">{cardPacksCopy.headingAccent}</span>{" "}
          {cardPacksCopy.headingTail}
        </h2>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
          <span className="shrink-0 font-pixel text-xs text-[var(--m-text-muted)]">{cardPacksCopy.jumpLabel}</span>
          <nav aria-label="Jump to a card pack" className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
            {razorpayPillars.map((pillar) => (
              <button
                key={pillar.id}
                type="button"
                onClick={() => jumpTo(pillar.id)}
                className="gr-press flex min-h-11 cursor-pointer items-center gap-2 border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] px-3 py-2 font-pixel text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
              >
                <span aria-hidden="true" className="size-2 shrink-0" style={{ backgroundColor: pillar.accent }} />
                {pillar.navLabel}
              </button>
            ))}
          </nav>
        </div>

        {/* Packs + sticky collection HUD */}
        <div className="relative mt-10 lg:mt-14">
          <div className="pointer-events-none sticky top-24 z-40 flex justify-end">
            <span
              aria-live="polite"
              className="border bg-[var(--m-bg-secondary)]/90 px-2.5 py-1.5 font-pixel text-[10px] tracking-widest backdrop-blur-sm sm:text-[11px]"
              style={{
                borderColor: fullSet ? "var(--m-teal-bright)" : "var(--m-border-strong)",
                color: fullSet ? "var(--m-teal-bright)" : "var(--m-text-muted)",
              }}
            >
              {fullSet ? `FULL SET · ${TOTAL_CARDS}/${TOTAL_CARDS}` : `COLLECTED ${pad2(collected)}/${TOTAL_CARDS}`}
            </span>
          </div>

          <div className="flex flex-col gap-16 lg:gap-24">
            {razorpayPillars.map((pillar, i) => (
              <Pack
                key={pillar.id}
                pillar={pillar}
                dealt={dealt[i]}
                packRef={(el) => {
                  packRefs.current[i] = el;
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
