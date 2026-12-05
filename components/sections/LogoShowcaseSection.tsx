/**
 * Geek Room — Bottom 3D Logo Showcase Section
 *
 * Bridges smoothly from DomainShowcaseAccordion using the same outer
 * architectural `.mistral-shell border-x` rails, frames the interactive
 * 3D blinking <GR/> logo & orbiting builder props on an illuminated dark
 * stage right above the footer, and pairs minimal large-font typography
 * with direct Join/Teams CTAs.
 */

import LogoScene from "@/components/sections/LogoScene";
import { MistralSlideButton } from "@/components/ui/MistralUI";

export default function LogoShowcaseSection() {
  return (
    <section
      aria-label="Geek Room 3D emblem"
      className="relative z-10 w-full overflow-x-clip bg-black"
    >
      <div className="mistral-shell relative border-x border-[var(--m-border)] px-4 sm:px-6 lg:px-10 pt-8 pb-12 lg:pt-12 lg:pb-16">
        {/* Bottom architectural intersection dots connecting smoothly onto Footer top border */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[2px] -left-[2px] z-20 size-1 bg-[var(--m-dot-color)]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[2px] -right-[2px] z-20 size-1 bg-[var(--m-dot-color)]"
        />

        {/* Quiet gradient hairline + center node separating the domain cards cleanly from the emblem stage */}
        <div
          aria-hidden="true"
          className="relative mx-auto mb-10 lg:mb-12 flex max-w-[1184px] items-center justify-center"
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[var(--m-border-strong)]/70 to-transparent" />
          <span className="absolute size-1.5 rounded-xs bg-[var(--m-teal-bright)]" />
        </div>

        {/* Minimal, high-contrast header above the 3D showcase */}
        <div className="relative z-10 mx-auto max-w-3xl px-2 text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[var(--m-teal-bright)]">
            The Room Is Open
          </p>
          <h2 className="mt-2.5 font-sans text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-tight text-white">
            Show up curious.{" "}
            <span className="text-[var(--m-teal-bright)]">Leave with proof.</span>
          </h2>
        </div>

        {/* Dedicated 3D Logo Stage — centered backdrop glow prevents floating in empty black void */}
        <div className="relative mx-auto mt-3 sm:mt-4 w-full h-[320px] sm:h-[440px] lg:h-[520px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div
              className="size-[340px] sm:size-[480px] lg:size-[580px] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, color-mix(in srgb, var(--m-teal-bright) 11%, transparent) 0%, color-mix(in srgb, var(--m-orange) 5%, transparent) 38%, transparent 72%)",
              }}
            />
          </div>
          <LogoScene variant="section" />
        </div>

        {/* Minimal bottom action bar */}
        <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <MistralSlideButton href="/join" label="Join Geek Room" variant="invert" />
          <MistralSlideButton href="/teams" label="Explore Teams" variant="outline" />
        </div>
      </div>
    </section>
  );
}
