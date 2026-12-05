"use client";

/**
 * Geek Room — "See Geek Room at work." Showcase Section
 *
 * Adopts the Razorpay Agentic Payments Suite architectural layout (`razorpay.com/agentic-payments/`):
 * - Intersecting wireframe rails (`CenterGrid`, `RightGrid`) + horizontal & vertical dashed lines
 * - Smooth bottom gradient dissolve so lines and section borders transition cleanly into LogoShowcaseSection
 * - Minimal copy paired with large, high-impact typography for instant scannability
 * - Alternating Right -> Left -> Right -> Left staggered frosted-glass cards
 */

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { domainShowcases } from "@/lib/data/mistralHome";
import { MistralSlideButton } from "@/components/ui/MistralUI";
import { SuiteCardVisual } from "@/components/sections/SuiteCardVisual";
import type { DomainShowcaseGroup } from "@/lib/types";

function StaggeredSuiteCard({
  group,
  index,
  reducedMotion,
}: {
  group: DomainShowcaseGroup;
  index: number;
  reducedMotion: boolean;
}) {
  const alignRight = index % 2 === 0;

  return (
    <div
      className={`relative z-10 flex w-full ${
        alignRight ? "justify-end" : "justify-start"
      }`}
    >
      <motion.article
        initial={
          reducedMotion
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 40, scale: 0.9 }
        }
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{
          type: "spring",
          stiffness: 240,
          damping: 26,
          duration: 0.5,
        }}
        style={{
          borderColor: `color-mix(in srgb, ${group.progressColor} 32%, var(--m-border-strong))`,
        }}
        className={`group relative flex w-full flex-col md:flex-row overflow-hidden rounded-xl border bg-[var(--m-bg-secondary)] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] transition-colors duration-300 hover:border-[var(--m-text-secondary)] ${
          alignRight ? "md:max-w-[780px]" : "md:max-w-[820px]"
        }`}
      >
        {/* Left Visual Showcase Column */}
        <div className="w-full md:w-[42%] shrink-0">
          <SuiteCardVisual group={group} />
        </div>

        {/* Right Copy & Dual Action Buttons (Minimal text, big clear font) */}
        <div className="flex flex-1 flex-col justify-between gap-5 sm:gap-6 p-5 sm:p-7 lg:p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono text-xs font-bold uppercase tracking-widest"
                style={{ color: group.progressColor }}
              >
                0{index + 1} · {group.title}
              </span>
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: group.progressColor }}
              />
            </div>

            <h3 className="font-sans text-2xl sm:text-3xl lg:text-[2rem] font-bold leading-tight tracking-tight text-white">
              {group.summaryTitle}
            </h3>

            <p className="text-base sm:text-lg leading-relaxed text-[var(--m-text-secondary)]">
              {group.highlightLine}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/join"
              className="inline-flex h-11 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-[var(--color-gr-accent)] px-5 font-sans text-sm font-semibold text-black transition-all hover:bg-[var(--m-teal-bright)]"
            >
              Join Track
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/teams"
              className="inline-flex h-11 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg border border-[var(--m-border-strong)] bg-black px-5 font-sans text-sm font-semibold text-white transition-colors hover:border-white hover:bg-[var(--m-bg-tertiary)]"
            >
              Read more
            </Link>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

export default function DomainShowcaseAccordion() {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <section
      aria-label="Geek Room domains showcase"
      className="relative z-10 overflow-x-clip bg-black pt-12 sm:pt-16 lg:pt-24 pb-0"
    >
      <div className="mistral-shell relative border-x border-[var(--m-border)] px-4 sm:px-6 lg:px-10">
        {/* Vertical dashed lead-in line dropping from the top border */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute left-1/2 top-0 h-20 -translate-x-1/2 border-l-2 border-dashed border-[var(--m-border-strong)]/70"
        />

        {/* Architectural Grid & Intersecting Dashed Lines Container (desktop md+) */}
        <div className="relative mx-auto max-w-[1184px] pt-4 pb-12 sm:pt-8 md:pb-20 lg:pb-28">
          {/* CenterGrid — solid wireframe rectangle dissolving smoothly into pure black before section end */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute left-1/2 top-48 bottom-0 w-[80%] max-w-[938px] -translate-x-1/2 border border-b-0 border-[var(--m-border-strong)]/75 [mask-image:linear-gradient(to_bottom,black_0%,black_58%,transparent_94%)]"
          >
            <span className="absolute -top-[2px] -left-[2px] size-1 bg-[var(--m-dot-color)]" />
            <span className="absolute -top-[2px] -right-[2px] size-1 bg-[var(--m-dot-color)]" />
          </div>

          {/* RightGrid — 50% vertical spine + top-right horizontal line dissolving smoothly into pure black */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute right-0 top-24 bottom-0 w-1/2 border-l border-t border-[var(--m-border-strong)]/75 [mask-image:linear-gradient(to_bottom,black_0%,black_58%,transparent_94%)]"
          >
            <span className="absolute -top-[2px] -left-[2px] size-1.5 rounded-xs bg-[var(--m-teal-bright)]" />
          </div>

          {/* Dashed Line Horizontal (upper crossing line) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute inset-x-0 top-24 border-t-[3px] border-dashed border-[var(--m-border-strong)]/55"
          />

          {/* Dashed Line Horizontal (lower-mid crossing line behind cards) */}
          <div
            aria-hidden="true"
            className="pointer-events-none hidden md:block absolute inset-x-0 top-[56%] border-t-[3px] border-dashed border-[var(--m-border-strong)]/55"
          />

          {/* Top-Left Editorial Header Block (Minimal copy, large bold type) */}
          <div className="relative z-10 mb-14 lg:mb-16 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-lg rounded-xl bg-black/80 py-2 pr-4 backdrop-blur-sm">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--m-teal-bright)] mb-3">
                All 9 GTBIT Domains
              </p>
              <h2 className="text-m-h2 text-white">
                See Geek Room at work.
              </h2>
              <p className="mt-3 text-lg leading-relaxed text-[var(--m-text-secondary)]">
                Four squads building across code, AI, design, and campus stage.
              </p>
            </div>

            <MistralSlideButton
              href="/teams"
              label="Explore teams & leads"
              variant="outline"
              className="self-start lg:self-auto bg-black/80"
            />
          </div>

          {/* Alternating Zig-Zag Staggered Cards Container */}
          <div className="relative z-10 flex flex-col gap-10 md:gap-14">
            {domainShowcases.map((group, idx) => (
              <StaggeredSuiteCard
                key={group.id}
                group={group}
                index={idx}
                reducedMotion={prefersReduced}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
