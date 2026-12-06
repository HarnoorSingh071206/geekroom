/**
 * Geek Room — Join Page (/join)
 *
 * Redesigned 2026-12-06 in the clean 3D style of /archive and /projects:
 * - Sits on the homepage's `.gr-pcb` surface inside the
 *   `max-w-7xl border-x border-white/60` frame.
 * - Hero: pixel-font heading + one CTA beside the three.js Join Hero
 *   (components/features/JoinHero.tsx): a large glossy Geek Room logo you
 *   can drag to spin. (Replaced the JoinPath doorway/portal the same day.)
 * - "How to join" as a clean numbered row, "Who can join?" cards,
 *   community links and the interest-form status.
 * - All text lives in lib/data/join.ts (moved out of this file).
 *
 * CONTENT STATUS:
 * - Social links are PLACEHOLDER (see lib/data/config.ts); "#" links render
 *   as disabled "coming soon" chips.
 * - No form backend is configured — submission is disabled.
 *   Integrate a verified form service (e.g. Formspree, Resend)
 *   before enabling the interest form.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageSquare, Camera, Globe, GitBranch } from "lucide-react";
import JoinHero from "@/components/features/JoinHero";
import { MistralSlideButton } from "@/components/ui/MistralUI";
import { socialLinks } from "@/lib/data/config";
import { joinCopy as copy } from "@/lib/data/join";

export const metadata: Metadata = {
  title: "Join Geek Room",
  description:
    "Join Geek Room — a college technology society open to all students, regardless of experience level.",
};

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>> = {
  MessageSquare,
  Camera,
  Globe,
  GitBranch,
};

export default function JoinPage() {
  return (
    <div className="relative flex-1 overflow-x-clip px-3 sm:px-6">
      <div className="gr-pcb mx-auto w-full max-w-7xl border-x border-white/60">
        <div className="mx-auto max-w-[1220px] px-5 pt-8 pb-16 sm:px-8 sm:pt-10 sm:pb-24 lg:px-10">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1 font-pixel text-xs tracking-wider text-[var(--m-text-muted)] uppercase transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> {copy.backLabel}
          </Link>

          {/* Hero: heading + CTA beside the 3D logo */}
          <header className="grid grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_1.15fr] lg:gap-6">
            <div className="pt-4 lg:pt-0">
              <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] uppercase sm:text-sm">{copy.kicker}</p>
              <h1 className="mt-2 font-pixel text-[2.5rem] leading-[1.05] text-white sm:text-6xl lg:text-[4.25rem]">
                {copy.heading}
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--m-text-muted)] sm:text-lg">{copy.intro}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <MistralSlideButton href={copy.heroCtaHref} label={copy.heroCtaLabel} variant="invert" />
                <MistralSlideButton href={copy.teamsCtaHref} label={copy.teamsCtaLabel} variant="outline" />
              </div>
            </div>
            <JoinHero spinHint={copy.spinHint} />
          </header>

          {/* How to join — numbered row */}
          <section aria-labelledby="how-heading" className="mt-14 sm:mt-20">
            <h2 id="how-heading" className="font-pixel text-2xl text-white sm:text-[1.75rem]">
              {copy.stepsHeading}
            </h2>
            <ol className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {copy.steps.map((step, i) => (
                <li key={step.title} className="relative">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center border border-[var(--m-teal-bright)] bg-[var(--m-bg-secondary)] font-pixel text-base text-[var(--m-teal-bright)]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {i < copy.steps.length - 1 && (
                      <span aria-hidden="true" className="hidden h-px flex-1 bg-gradient-to-r from-[var(--m-teal-bright)] to-[var(--m-border-strong)] lg:block" />
                    )}
                  </div>
                  <h3 className="mt-4 font-pixel text-base text-white">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--m-text-muted)]">{step.description}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Who can join */}
          <section aria-labelledby="who-heading" className="mt-16 sm:mt-20">
            <h2 id="who-heading" className="font-pixel text-2xl text-white sm:text-[1.75rem]">
              {copy.audienceHeading}
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {copy.audiences.map((a) => (
                <li key={a.label} className="border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] p-5">
                  <h3 className="font-pixel text-lg text-[var(--m-teal-bright)]">{a.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--m-text-muted)]">{a.description}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Find us + interest form */}
          <div className="mt-16 grid grid-cols-1 gap-4 sm:mt-20 lg:grid-cols-2">
            <section id="community" aria-labelledby="community-heading" className="scroll-mt-28 border border-[var(--m-border-strong)] p-5 sm:p-6">
              <h2 id="community-heading" className="scroll-mt-28 font-pixel text-2xl text-white">
                {copy.findUsHeading}
              </h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {socialLinks.map((link) => {
                  const Icon = iconMap[link.icon];
                  const isPlaceholder = link.url === "#";
                  return (
                    <li key={link.platform}>
                      {isPlaceholder ? (
                        <span
                          aria-label={`Geek Room on ${link.platform} (link not yet available)`}
                          className="inline-flex min-h-10 cursor-not-allowed items-center gap-2 border border-[var(--m-border)] px-3 font-mono text-xs text-[var(--m-text-muted)]"
                        >
                          {Icon && <Icon size={15} aria-hidden />}
                          {link.platform}
                          <span className="text-[10px] tracking-wider uppercase opacity-80">· {copy.comingSoonLabel}</span>
                        </span>
                      ) : (
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Geek Room on ${link.platform}`}
                          className="inline-flex min-h-10 items-center gap-2 border border-[var(--m-border-strong)] px-3 font-mono text-xs text-white transition-colors hover:border-[var(--m-teal-bright)] hover:text-[var(--m-teal-bright)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
                        >
                          {Icon && <Icon size={15} aria-hidden />}
                          {link.platform}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="form-heading" className="border border-dashed border-[var(--m-border-strong)] p-5 sm:p-6">
              <h2 id="form-heading" className="font-pixel text-2xl text-white">
                {copy.formHeading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--m-text-muted)]">{copy.formBody}</p>
              <p className="mt-4 inline-block border border-[var(--m-border)] px-3 py-1.5 font-mono text-xs text-[var(--m-yellow)]">
                {copy.formStatus}
              </p>
              <p className="mt-4 text-sm text-[var(--m-text-muted)]">
                {copy.formFallbackLead}{" "}
                <Link
                  href="#community"
                  className="text-white underline decoration-[var(--m-teal-bright)] underline-offset-4 transition-colors hover:text-[var(--m-teal-bright)]"
                >
                  {copy.formFallbackLink}
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
