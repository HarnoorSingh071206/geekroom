/**
 * Geek Room — Teams Page (/teams)
 *
 * Matches the reference layout in `images/Screenshot_20261125_155651.png`
 * adapted cleanly to Geek Room GTBIT's dark architectural canvas:
 * - Split top editorial header ("Meet Our Team:" eyebrow + display heading left,
 *   introductory paragraph right)
 * - Signature tall pill-oval portraits (`aspect-[4/5] rounded-full`) with soft
 *   colored matte backdrops covering President, Domain Leads, and Co-Leads
 * - Clickable cards opening a modal for each member's full intro & social links
 * - Bottom Join CTA paired with the sweeping geometric ribbon accent
 * - Team Orbit (components/features/TeamOrbit.tsx, three.js): a scroll-driven
 *   3D org chart between the header and the grid (rendered by TeamMemberGrid)
 * - Header uses the site's pixel display font (matches the redesigned homepage)
 * - Page sits on the homepage's `.gr-pcb` surface inside the `max-w-7xl
 *   border-x border-white/60` frame (was plain `bg-black`, 2026-12-05)
 *
 * CONTENT STATUS:
 * Member names, portraits (`avatarUrl`), and intros are structured placeholders
 * in `lib/data/teams.ts` ready to be populated with real GTBIT chapter members.
 */

import type { Metadata } from "next";
import Link from "next/link";
import TeamMemberGrid from "@/components/features/TeamMemberGrid";
import { teamRoster } from "@/lib/data/teams";

export const metadata: Metadata = {
  title: "Teams",
  description:
    "Meet Geek Room GTBIT's President, Vice President, domain leads, and co-leads across all 9 technical and creative domains.",
};

export default function TeamsPage() {
  return (
    <div className="relative flex-1 overflow-x-clip px-3 sm:px-6">
      {/* Same gridded surface + white-railed frame as the homepage sections */}
      <div className="gr-pcb mx-auto w-full max-w-7xl border-x border-white/60">
      <div className="mx-auto max-w-[1220px] px-5 sm:px-8 lg:px-10 pt-10 sm:pt-14 pb-12">
        {/* Top Split Editorial Header */}
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] uppercase sm:text-sm">
              Meet Our Team:
            </p>
            <h1 className="mt-2 font-pixel text-[2rem] sm:text-5xl lg:text-[3.25rem] leading-[1.1] text-white">
              Bringing Passion and
              <br />
              Expertise Together
            </h1>
          </div>

          <p className="max-w-md text-sm sm:text-base leading-relaxed text-[var(--m-text-muted)]">
            Welcome to our team page, highlighting our President &amp; Vice
            President, domain leads, and co-leads guiding Geek Room GTBIT across
            9 disciplines. Click any profile to read their introduction.
          </p>
        </header>

        {/* Member Grid — inline alternating oval & rounded-square cards */}
        <TeamMemberGrid members={teamRoster} />

        {/* Bottom CTA ("Interested in joining our team?") */}
        <div className="relative z-10 mt-20 sm:mt-24 pb-4">
          <h2 className="font-pixel text-2xl sm:text-[1.75rem] text-white">
            Interested in joining our dynamic team?
          </h2>
          <p className="mt-2 text-base text-[var(--m-text-muted)]">
            Check out our{" "}
            <Link
              href="/join"
              className="font-medium text-white underline underline-offset-4 decoration-[var(--color-gr-accent)] transition-colors hover:text-[var(--m-teal-bright)]"
            >
              join page
            </Link>{" "}
            for more information.
          </p>
        </div>
      </div>

      {/* Signature Bottom Geometric Ribbon Wave matching Reference Screenshot */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative w-full overflow-hidden pt-2"
      >
        <svg
          viewBox="0 0 1440 130"
          fill="none"
          preserveAspectRatio="none"
          className="block h-20 sm:h-28 lg:h-32 w-full"
        >
          {/* Main sweeping S-curve bar */}
          <path
            d="M0 112 H500 C610 112 650 30 765 30 H1210"
            stroke="var(--color-gr-accent)"
            strokeWidth="36"
            strokeLinecap="butt"
          />
          {/* Secondary bottom right accent bar */}
          <path
            d="M915 112 H1440"
            stroke="var(--color-gr-accent-2)"
            strokeWidth="36"
            strokeLinecap="butt"
            opacity="0.88"
          />
        </svg>
      </div>
      </div>
    </div>
  );
}
