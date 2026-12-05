"use client";

/**
 * Geek Room — Scroll-Stacking Pillars & Domains Section
 *
 * Razorpay-inspired scroll-stacking card deck adapted to Geek Room GTBIT's solid dark slate surfaces:
 *
 * 1. Editorial Section Header + Under-Heading Quick-Jump Strip ("With Geek Room, you can: ...")
 * 2. Scroll-Linked Stacking Deck (`md+`):
 *    - Each pillar card uses `position: sticky` with staggered cascading `top` offsets (`104px + idx * 24px`).
 *    - As the user scrolls down, subsequent cards slide smoothly up over earlier cards while underlying
 *      cards smoothly scale down (`1 -> 0.96 -> 0.92 -> 0.88`), nudge upward, and dim slightly to
 *      create a layered 3D deck effect.
 *    - Quick-jump header links scroll to measured unstuck natural document coordinates smoothly.
 * 3. Inside each stacking card:
 *    - Header with index, title, badge pill, optional sub-filter tabs, and horizontal scroll controls.
 *    - Large legible domain/pillar cards with zero gradients.
 * 4. Mobile (`< md`): Clean responsive stacked cards with horizontal track.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { razorpayPillars } from "@/lib/data/mistralHome";
import type { PillarSubCard, RazorpayPillarItem } from "@/lib/types";
import { PillarCardVisual } from "@/components/sections/PillarCardVisual";

const STICKY_BASE_TOP = 104;
const STICKY_STEP_PX = 24;
const STACK_SCALES = [1, 0.96, 0.92, 0.88];
const STACK_Y = [0, -2, -4, -6];
const STACK_DIM = [0, 0.18, 0.34, 0.48];

/** Default strictly ascending fallback stops prior to layout measurement. */
const INITIAL_STOPS = [900, 1500, 2100, 2700];

function SubProductCard({ item }: { item: PillarSubCard }) {
  return (
    <article className="group/subcard relative flex min-h-[268px] sm:min-h-[280px] w-[78vw] max-w-[280px] sm:w-[276px] md:w-full snap-start shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] p-4 sm:p-5 transition-colors duration-200 hover:border-[var(--m-text-secondary)]">
      {/* Clean Visual Header */}
      <div className="h-[96px] w-full shrink-0 transition-transform duration-300 ease-out md:group-hover/subcard:-translate-y-1">
        <PillarCardVisual visual={item.visual} accent={item.accent} />
      </div>

      {/* Big Title + Minimum Copy */}
      <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
        <div>
          <h4 className="font-sans text-xl sm:text-[1.35rem] font-bold leading-snug text-white">
            {item.title}
          </h4>
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--m-text-secondary)]">
            {item.description}
          </p>
        </div>

        <div>
          <Link
            href={item.primaryCtaHref}
            className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-white transition-colors hover:text-[var(--m-teal-bright)]"
          >
            {item.primaryCtaLabel}
            <ArrowRight className="size-4 transition-transform duration-200 group-hover/subcard:translate-x-1" />
          </Link>
        </div>
      </div>
    </article>
  );
}

interface StackingDeckCardProps {
  pillar: RazorpayPillarItem;
  index: number;
  total: number;
  scrollY: MotionValue<number>;
  stops: number[];
  reducedMotion: boolean;
  cardRef: (el: HTMLElement | null) => void;
}

function StackingDeckCard({
  pillar,
  index,
  total,
  scrollY,
  stops,
  reducedMotion,
  cardRef,
}: StackingDeckCardProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>(
    pillar.filterTabs?.[0] ?? "All"
  );
  const trackRef = useRef<HTMLDivElement>(null);

  const visibleCards = useMemo(() => {
    if (!pillar.filterTabs || selectedFilter === pillar.filterTabs[0]) {
      return pillar.cards;
    }
    return pillar.cards.filter((c) => c.categoryGroup === selectedFilter);
  }, [pillar.cards, pillar.filterTabs, selectedFilter]);

  // Compute strictly ascending scroll ranges for this card's receding stack transforms
  const remaining = Math.max(0, total - 1 - index);
  const inputRange =
    remaining > 0 ? stops.slice(index, index + remaining + 1) : [0, 1];
  const scaleRange =
    remaining > 0 ? STACK_SCALES.slice(0, remaining + 1) : [1, 1];
  const yRange =
    remaining > 0 ? STACK_Y.slice(0, remaining + 1) : [0, 0];
  const dimRange =
    remaining > 0 ? STACK_DIM.slice(0, remaining + 1) : [0, 0];

  const scale = useTransform(scrollY, inputRange, scaleRange, { clamp: true });
  const y = useTransform(scrollY, inputRange, yRange, { clamp: true });
  const dimOpacity = useTransform(scrollY, inputRange, dimRange, { clamp: true });

  const stickyTopPx = STICKY_BASE_TOP + index * STICKY_STEP_PX;
  const needsHorizontalScroll = visibleCards.length > 4;

  const scrollTrack = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir * 320,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <motion.section
      ref={cardRef}
      aria-labelledby={`${pillar.id}-heading`}
      style={{
        top: `${stickyTopPx}px`,
        zIndex: 10 + index,
        scale: reducedMotion ? 1 : scale,
        y: reducedMotion ? 0 : y,
      }}
      className="md:sticky origin-top will-change-transform rounded-2xl border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] p-5 sm:p-6 lg:p-7 shadow-[0_-12px_36px_-10px_rgba(0,0,0,0.9),0_20px_50px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)]"
    >
      {/* Subtle progressive darkening veil as subsequent cards stack above this one */}
      {!reducedMotion && remaining > 0 && (
        <motion.div
          aria-hidden="true"
          style={{ opacity: dimOpacity }}
          className="pointer-events-none absolute inset-0 z-20 rounded-2xl bg-black"
        />
      )}

      {/* Top Accent Hairline so stacked card rims stand out cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-[2px] rounded-full opacity-90"
        style={{ backgroundColor: pillar.accent }}
      />

      {/* Card Header Row */}
      <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="font-mono text-sm font-bold uppercase tracking-widest"
            style={{ color: pillar.accent }}
          >
            {pillar.index}
          </span>
          <h3
            id={`${pillar.id}-heading`}
            className="font-sans text-2xl sm:text-3xl lg:text-[2.125rem] font-bold tracking-tight text-white"
          >
            {pillar.heading}
          </h3>
          {pillar.badge && (
            <span className="rounded-full border border-[var(--m-border-strong)] bg-[var(--m-bg-tertiary)] px-3 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--m-text-secondary)]">
              {pillar.badge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {needsHorizontalScroll && (
            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollTrack(-1)}
                aria-label={`Scroll ${pillar.heading} cards left`}
                className="flex size-8 items-center justify-center rounded-full border border-[var(--m-border-strong)] bg-[var(--m-bg-tertiary)] text-[var(--m-text-secondary)] transition-colors hover:border-white hover:text-white cursor-pointer"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack(1)}
                aria-label={`Scroll ${pillar.heading} cards right`}
                className="flex size-8 items-center justify-center rounded-full border border-[var(--m-border-strong)] bg-[var(--m-bg-tertiary)] text-[var(--m-text-secondary)] transition-colors hover:border-white hover:text-white cursor-pointer"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          )}

          <Link
            href={pillar.ctaHref}
            className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold text-[var(--m-text-secondary)] transition-colors hover:text-[var(--m-teal-bright)]"
          >
            {pillar.ctaLabel}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Subtitle + Optional Sub-Category Filter Strip (mirrors Razorpay Accept Payments tabs) */}
      <div className="relative z-10 mt-2.5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="max-w-2xl text-base sm:text-lg text-[var(--m-text-muted)]">
          {pillar.subtitle}
        </p>

        {pillar.filterTabs && (
          <div
            role="tablist"
            aria-label={`${pillar.heading} categories`}
            className="flex flex-wrap items-center gap-1.5 border-b border-[var(--m-border)] pb-1 lg:border-b-0 lg:pb-0"
          >
            {pillar.filterTabs.map((tab) => {
              const isSelected = selectedFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedFilter(tab)}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[var(--m-teal-bright)] text-[var(--m-bg-primary)]"
                      : "border border-[var(--m-border)] bg-[var(--m-bg-tertiary)] text-[var(--m-text-muted)] hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Inner Cards Grid (4-col desktop when <= 4 cards, smooth horizontal snap track on mobile / >4) */}
      <div className="relative z-10 mt-4 flex items-center justify-between md:hidden">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--m-text-muted)]">
          Swipe tracks →
        </span>
      </div>
      <div
        ref={trackRef}
        className={`no-scrollbar relative z-10 mt-2 md:mt-5 touch-pan-x snap-x snap-mandatory md:snap-none ${
          needsHorizontalScroll
            ? "flex gap-4 overflow-x-auto pb-1 md:grid md:grid-flow-col md:auto-cols-[minmax(252px,24%)]"
            : "flex gap-4 overflow-x-auto pb-1 md:grid md:grid-cols-2 lg:grid-cols-4 md:overflow-visible md:pb-0"
        }`}
      >
        {visibleCards.map((subCard) => (
          <SubProductCard key={subCard.id} item={subCard} />
        ))}
      </div>
    </motion.section>
  );
}

export default function StickyPillarsSection() {
  const prefersReduced = Boolean(useReducedMotion());
  const deckRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const [scrollStops, setScrollStops] = useState<number[]>(INITIAL_STOPS);

  const { scrollY } = useScroll();

  /**
   * Measure unstuck scroll positions from natural card heights + gap so quick-jump
   * navigation and stacked-card transforms remain accurate even while cards are sticky-pinned.
   */
  const measureLayout = useCallback(() => {
    const deck = deckRef.current;
    if (!deck) return;

    const deckRect = deck.getBoundingClientRect();
    const deckDocTop = deckRect.top + window.scrollY;
    const computedGap = parseFloat(window.getComputedStyle(deck).rowGap || "48") || 48;

    const isDesktop = window.innerWidth >= 768;
    const stops: number[] = [];
    let accumulatedHeight = 0;

    for (let i = 0; i < razorpayPillars.length; i++) {
      const cardEl = cardRefs.current[i];
      const stickyOffset = isDesktop
        ? STICKY_BASE_TOP + i * STICKY_STEP_PX
        : 84;
      const rawStop = deckDocTop + accumulatedHeight - stickyOffset;
      const prev = stops[i - 1] ?? -Infinity;
      // Keep strictly monotonic for Motion useTransform
      stops.push(Math.max(prev + 80, rawStop));

      const cardH = cardEl?.offsetHeight || 470;
      accumulatedHeight += cardH + computedGap;
    }

    setScrollStops(stops);
  }, []);

  useEffect(() => {
    measureLayout();

    const deck = deckRef.current;
    const ro = deck ? new ResizeObserver(() => measureLayout()) : null;
    if (deck && ro) {
      ro.observe(deck);
      cardRefs.current.forEach((el) => {
        if (el) ro.observe(el);
      });
    }
    window.addEventListener("resize", measureLayout, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measureLayout);
    };
  }, [measureLayout]);

  const handleJumpTo = (idx: number) => {
    const targetY = scrollStops[idx];
    if (typeof targetY === "number" && Number.isFinite(targetY)) {
      window.scrollTo({
        top: Math.max(0, targetY + 4),
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
  };

  return (
    <section
      aria-label="Geek Room domains and pillars"
      className="relative z-10 bg-black border-b border-[var(--m-border)] pb-16 lg:pb-24"
    >
      {/* ── Top Fold Header + Under-Heading Quick-Jump Strip (mirrors Razorpay 2nd fold header) ── */}
      <div className="mistral-shell border-x border-[var(--m-border)] px-4 sm:px-6 lg:px-10 pt-12 sm:pt-16 lg:pt-24 pb-8 lg:pb-12">
        <div className="mx-auto max-w-5xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-gr-accent)]/35 bg-[var(--m-bg-tertiary)] px-3 py-1 mb-5">
            <span className="size-1.5 rounded-full bg-[var(--m-teal-bright)]" />
            <span className="font-mono text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[var(--m-teal-bright)]">
              All 9 GTBIT Domains &amp; Culture
            </span>
          </div>

          <h2 className="text-m-h2 max-w-4xl text-white">
            The all-in-one{" "}
            <span className="text-[var(--m-teal-bright)]">builder collective</span>{" "}
            you&rsquo;ve been looking for.
          </h2>

          {/* Under heading quick-jump nav ("With Geek Room, you can: | ...") */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--m-text-muted)] shrink-0">
              With Geek Room, you can:
            </span>
            <span
              aria-hidden="true"
              className="hidden sm:block h-5 w-[3px] shrink-0 rounded-full bg-[var(--m-teal-bright)]"
            />
            <nav
              aria-label="Jump to Geek Room pillar"
              className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2"
            >
              {razorpayPillars.map((pillar, idx) => (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => handleJumpTo(idx)}
                  className="group relative flex min-h-[42px] sm:min-h-0 items-center justify-center sm:justify-start rounded-lg sm:rounded-none border border-[var(--m-border)] sm:border-0 bg-[var(--m-bg-secondary)] sm:bg-transparent px-3 py-2 sm:px-0 sm:py-1 font-sans text-xs sm:text-base font-semibold text-[var(--m-text-secondary)] transition-colors hover:text-white cursor-pointer text-center sm:text-left"
                >
                  <span>{pillar.navLabel}</span>
                  <span
                    aria-hidden="true"
                    className="hidden sm:block absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100"
                    style={{ backgroundColor: pillar.accent }}
                  />
                </button>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* ── Sticky Deck Area (Scroll-Stacking Cards) ── */}
      <div className="mistral-shell border-x border-[var(--m-border)] px-3 sm:px-6 lg:px-10">
        {/* Scroll-Stacking Card Track (MUST remain overflow-visible so sticky works) */}
        <div
          ref={deckRef}
          className="mx-auto flex max-w-[1316px] flex-col gap-10 md:gap-14 pb-8 md:pb-16"
        >
          {razorpayPillars.map((pillar, idx) => (
            <StackingDeckCard
              key={pillar.id}
              pillar={pillar}
              index={idx}
              total={razorpayPillars.length}
              scrollY={scrollY}
              stops={scrollStops}
              reducedMotion={prefersReduced}
              cardRef={(el) => {
                cardRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
