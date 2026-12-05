"use client";

/**
 * Geek Room — Mistral.ai Architectural Hero Section
 *
 * Replicates https://mistral.ai/'s signature HeroHomeSentenceCenter layout & choreography
 * with the particle/web backdrop (HeroCanvas) and centered hero typography.
 * Note: The 3D Geek Room blinking logo (LogoScene) is intentionally hidden here while
 * keeping components/sections/LogoScene.tsx intact.
 *
 * Architectural details matching mistral.ai:
 * - Full-height architectural box (`max-w-[1440px] border-x`)
 * - Vertical left & right structural grid rails with 4px corner intersection dots
 * - Giant subtle wireframe circle arc along top-left perimeter
 * - Colored sunset geometric squares & 45° rotated diamonds at bottom corners with idle choreography
 * - Top rail magnetic pixel claw (`js-icon-grapple`) following mouse X smoothly
 * - Stepped pixel art motifs (pixel cat silhouette & castle/builder blocks)
 * - Centered staggered mask-reveal Mistral display headline + interactive launch bar
 */

import { useEffect, useRef } from "react";
import Link from "next/link";
import { animate, stagger } from "animejs";
import HeroCanvas from "@/components/sections/HeroCanvas";
import { PixelIcon } from "@/components/ui/MistralUI";
import { prefersReducedMotion } from "@/lib/animations/anime";

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const grappleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = prefersReducedMotion();
    const squares = Array.from(section.querySelectorAll<HTMLElement>(".m-hero-sq"));
    const dots = Array.from(section.querySelectorAll<HTMLElement>(".m-hero-dot"));

    if (reduced) {
      squares.forEach((sq) => {
        sq.style.transform = sq.dataset.rotated === "true" ? "rotate(45deg)" : "none";
      });
      return;
    }

    // Intro stagger on corner geometric blocks matching mistral.ai appearAnimation
    const introSq = animate(squares, {
      scale: [0.35, 1],
      delay: stagger(65, { start: 80 }),
      duration: 650,
      ease: "outExpo",
    });

    const introDots = animate(dots, {
      scale: [0, 1],
      delay: stagger(80, { start: 300 }),
      duration: 400,
      ease: "outExpo",
    });

    // Subtle idle breathing / un-rotate loop on hero accent squares
    const morphBlocks = Array.from(
      section.querySelectorAll<HTMLElement>(".m-hero-morph")
    );
    const idleLoop = animate(morphBlocks, {
      rotate: ["45deg", "0deg"],
      duration: 1800,
      delay: 1600,
      loop: true,
      alternate: true,
      loopDelay: 2200,
      ease: "inOutQuart",
    });

    // Top-rail magnetic pixel grapple tracking mouse X with debounced easing
    let timer: number | undefined;
    const onMouseMove = (e: MouseEvent) => {
      if (timer) window.clearTimeout(timer);
      const clientX = e.clientX;
      timer = window.setTimeout(() => {
        const grapple = grappleRef.current;
        if (!grapple) return;
        const rect = section.getBoundingClientRect();
        const x = Math.max(24, Math.min(rect.width - 72, clientX - rect.left - 24));
        grapple.style.transform = `translateX(${x}px)`;
      }, 280);
    };

    section.addEventListener("mousemove", onMouseMove, { passive: true });

    return () => {
      if (timer) window.clearTimeout(timer);
      section.removeEventListener("mousemove", onMouseMove);
      introSq.revert();
      introDots.revert();
      idleLoop.revert();
    };
  }, []);

  const handleScrollExplore = () => {
    const target = document.getElementById("explore");
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Geek Room introduction"
      className="relative -mt-20 flex min-h-[600px] sm:min-h-[680px] h-[100dvh] max-h-[980px] w-full flex-col overflow-hidden pt-20"
    >
      {/* ── Preserved Hero Particle/Web Engine (scroll-reactive) ── */}
      <HeroCanvas />

      {/* 3D Geek Room LogoScene hidden per request (component preserved in LogoScene.tsx) */}

      {/* ── Mistral.ai Architectural Frame Box (border-x max-w-[1440px]) ── */}
      <div className="mistral-shell relative flex flex-1 flex-col justify-center border-x border-[var(--m-border)]">
        {/* ── Background Architectural Layer (Rails, Wireframe Circle, Corner Pixel Blocks) ── */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] flex justify-between overflow-hidden"
        >
          {/* Magnetic Top Rail Grapple Claw (tracks cursor X like mistral.ai) */}
          <div
            ref={grappleRef}
            className="hidden lg:block absolute top-16 left-0 z-10 w-10 transition-transform duration-[1800ms] ease-in-out"
            style={{ transform: "translateX(72%)" }}
          >
            <svg viewBox="0 0 36 42" fill="none" className="w-full h-auto text-[var(--m-text-muted)]">
              <rect x="16" y="0" width="4" height="10" fill="currentColor" />
              <rect x="10" y="10" width="16" height="4" fill="var(--m-orange)" />
              <rect x="6" y="14" width="4" height="10" fill="currentColor" />
              <rect x="26" y="14" width="4" height="10" fill="currentColor" />
              <rect x="10" y="24" width="4" height="4" fill="var(--color-gr-accent)" />
              <rect x="22" y="24" width="4" height="4" fill="var(--color-gr-accent)" />
            </svg>
          </div>

          {/* LEFT VERTICAL ARCHITECTURAL COLUMN RAIL */}
          <div className="relative hidden sm:flex h-full w-14 lg:w-24 shrink-0 border-r border-[var(--m-border)] flex-col justify-end">
            {/* Giant wireframe circle arc intersecting upper-left quadrant */}
            <div className="pointer-events-none absolute -top-[320px] -left-[220px] sm:-top-[480px] sm:-left-[340px] lg:-top-[620px] lg:-left-[450px] aspect-square w-[520px] sm:w-[760px] lg:w-[920px] rounded-full border border-[var(--m-border)] opacity-70" />

            {/* 4px architectural intersection square dots */}
            <span className="m-hero-dot absolute -right-[2px] top-44 lg:top-56 size-1 bg-[var(--m-dot-color)]" />
            <span className="m-hero-dot absolute -right-[2px] bottom-24 lg:bottom-48 size-1 bg-[var(--m-dot-color)]" />

            {/* Stepped Pixel Mascot silhouette perched atop the blocks */}
            <div className="mx-auto mb-0.5 w-8 sm:w-10 lg:w-11 opacity-90">
              <svg viewBox="0 0 24 22" fill="none" className="w-full h-auto">
                <rect x="4" y="2" width="3" height="3" fill="var(--m-text-primary)" />
                <rect x="15" y="2" width="3" height="3" fill="var(--m-text-primary)" />
                <rect x="4" y="5" width="14" height="7" fill="var(--m-text-primary)" />
                <rect x="7" y="7" width="2" height="2" fill="var(--m-bg-primary)" />
                <rect x="13" y="7" width="2" height="2" fill="var(--m-bg-primary)" />
                <rect x="6" y="12" width="12" height="2" fill="var(--m-orange)" />
                <rect x="6" y="14" width="12" height="8" fill="var(--m-text-primary)" />
                <rect x="2" y="16" width="4" height="4" fill="var(--m-text-primary)" />
              </svg>
            </div>

            {/* Stacked geometric square blocks */}
            <div className="m-hero-sq aspect-square w-full origin-bottom-left bg-[var(--m-yellow)]" />
            <div className="m-hero-sq aspect-square w-full origin-bottom-left bg-[var(--m-tangerine)]" />
          </div>

          {/* CENTER FLOOR CORNERS (Factory/Tech blocks left, Castle/Diamonds right) */}
          <div className="flex flex-1 items-end justify-between">
            {/* Center-Left cluster */}
            <div className="flex items-end">
              <div
                data-rotated="true"
                className="m-hero-sq m-hero-morph m-2 sm:m-3 lg:m-4 aspect-square w-8 sm:w-12 lg:w-16 origin-center rotate-45 bg-[var(--m-orange)]"
              />
              <div className="m-hero-sq hidden sm:block aspect-square w-10 lg:w-14 origin-bottom-left bg-[var(--m-yellow)]" />
              {/* Pixel Factory / Terminal motif */}
              <div className="m-hero-sq hidden md:block ml-3 mb-0 w-10 text-[var(--m-orange)]">
                <svg viewBox="0 0 24 20" fill="none" className="w-full h-auto">
                  <rect x="2" y="8" width="6" height="12" fill="currentColor" />
                  <rect x="8" y="12" width="6" height="8" fill="var(--m-tangerine)" />
                  <rect x="14" y="6" width="8" height="14" fill="var(--m-yellow)" />
                  <rect x="16" y="10" width="2" height="3" fill="var(--m-bg-primary)" />
                  <rect x="16" y="15" width="2" height="3" fill="var(--m-bg-primary)" />
                </svg>
              </div>
            </div>

            {/* Center-Right cluster */}
            <div className="flex items-end">
              <div className="flex flex-col items-center">
                {/* Pixel Citadel motif perched on red square */}
                <div className="m-hero-sq hidden sm:block mb-0.5 w-9 text-[var(--color-gr-accent)]">
                  <svg viewBox="0 0 24 18" fill="none" className="w-full h-auto">
                    <rect x="10" y="0" width="2" height="5" fill="var(--m-orange)" />
                    <rect x="12" y="0" width="4" height="3" fill="var(--m-orange)" />
                    <rect x="6" y="5" width="12" height="13" fill="currentColor" />
                    <rect x="4" y="8" width="2" height="10" fill="currentColor" />
                    <rect x="18" y="8" width="2" height="10" fill="currentColor" />
                    <rect x="10" y="12" width="4" height="6" fill="var(--m-bg-primary)" />
                  </svg>
                </div>
                <div className="m-hero-sq aspect-square w-10 sm:w-14 lg:w-20 origin-bottom-right bg-[var(--m-red)]" />
              </div>
              <div
                data-rotated="true"
                className="m-hero-sq m-hero-morph hidden lg:block m-4 aspect-square w-16 origin-center rotate-45 bg-[var(--m-orange)]"
              />
            </div>
          </div>

          {/* RIGHT VERTICAL ARCHITECTURAL COLUMN RAIL */}
          <div className="relative hidden lg:flex h-full w-24 shrink-0 border-l border-[var(--m-border)] flex-col justify-end">
            <span className="m-hero-dot absolute -left-[2px] bottom-48 size-1 bg-[var(--m-dot-color)]" />
            <div
              data-rotated="true"
              className="m-hero-sq m-hero-morph m-3.5 aspect-square w-16 origin-center rotate-45 bg-[var(--color-gr-accent)]"
            />
            <div className="m-hero-sq aspect-square w-full origin-bottom-right bg-[var(--m-yellow)]" />
            <div className="m-hero-sq aspect-square w-full origin-bottom-right bg-[var(--m-tangerine)]" />
          </div>
        </div>

        {/* ── Centered Hero Headline + Mistral Interactive Launch Bar ── */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-5 sm:px-16 lg:px-28 pt-6 pb-20 sm:py-10 text-center">
          <h1 className="sr-only">
            Geek Room GTBIT — Student-led technology society established in 2024 across nine technical and non-technical domains.
          </h1>

          {/* Staggered Mistral Mask-Reveal Display Title */}
          <div aria-hidden="true" className="w-full max-w-7xl text-[clamp(2rem,6.7vw,6rem)] leading-[1.12] tracking-[-0.025em] font-medium text-[var(--m-text-primary)]">
            <div className="overflow-hidden py-[0.04em]">
              <span
                className="animate-m-hero-line inline-block"
                style={{ animationDelay: "120ms" }}
              >
                Geek Room{" "}
                <span className="inline-grid grid-cols-2 grid-rows-2 gap-0.5 align-middle mx-1 w-[0.68em] h-[0.68em] border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] p-1">
                  <span className="block size-full bg-[var(--color-gr-accent)]" />
                  <span className="block size-full bg-[var(--m-yellow)]" />
                  <span className="block size-full bg-[var(--m-orange)]" />
                  <span className="block size-full bg-[var(--m-red)]" />
                </span>
                is{" "}
                <span className="inline-block whitespace-nowrap">
                  <span className="inline-block text-[1.14em] font-semibold tracking-[-0.02em] text-[var(--m-red)]">
                    GTBIT
                  </span>
                  &rsquo;s
                </span>
              </span>
            </div>
            <div className="overflow-hidden">
              <span
                className="animate-m-hero-line inline-block"
                style={{ animationDelay: "260ms" }}
              >
                builder collective.
              </span>
            </div>
          </div>

          <p className="mt-4 sm:mt-6 max-w-4xl text-[15px] sm:text-xl lg:text-2xl font-normal text-[var(--m-text-muted)] leading-relaxed">
            Established in 2024 at Guru Tegh Bahadur Institute of Technology. Nine active technical
            and creative domains building software, intelligent systems, and community on campus.
          </p>

          {/* Mistral Bottom Interactive Pill Bar ("Vibe for desktop >" architectural bar) */}
          <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row w-full sm:w-auto items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={handleScrollExplore}
              className="m-card-surface group/bar flex w-full sm:w-auto justify-center items-center gap-3 rounded-xl border border-[var(--m-border-strong)] p-1.5 pr-4 backdrop-blur-md transition-all duration-300 hover:gap-5 hover:border-[var(--m-teal-bright)] cursor-pointer min-h-[48px]"
            >
              {/* Dark square badge with animated 3-bar equalizer wave matching Mistral bar */}
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-black">
                <span className="flex items-end gap-0.5 h-4">
                  <span className="animate-m-wave-a w-1 h-full bg-[var(--m-yellow)]" />
                  <span className="animate-m-wave-b w-1 h-full bg-[var(--m-orange)]" />
                  <span className="animate-m-wave-c w-1 h-full bg-[var(--m-teal-bright)]" />
                </span>
              </span>
              <span className="font-sans text-sm font-semibold text-white">
                Explore all 9 domains
              </span>
              <PixelIcon
                name="arrowRight"
                className="size-4 text-[var(--m-teal-bright)] transition-transform duration-300 group-hover/bar:translate-x-1 group-hover/bar:text-white"
              />
            </button>

            <Link
              href="/join"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[var(--m-text-primary)] px-5 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--m-bg-primary)] transition-colors hover:bg-[#e5e5df]"
            >
              Join Geek Room
              <PixelIcon name="arrowRight" className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll anchor target matching Mistral #start */}
      <div id="explore" className="h-0 scroll-mt-20" />
    </section>
  );
}
