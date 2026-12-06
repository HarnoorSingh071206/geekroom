/**
 * Geek Room Footer
 *
 * Clean, minimal, zero boxed grids, with GTBIT attribution, Back to top link,
 * and the GEEKROOM GTBIT typographic endmark.
 * Consistent across all pages via root layout.
 *
 * Stacking note: `relative z-10` paints cleanly above fixed hero canvas (z-0).
 */

import { ArrowUp } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative z-10 mt-auto overflow-hidden border-t border-[var(--m-border)] bg-[var(--m-bg-primary)] text-[var(--m-text-primary)]">
      <div className="mistral-shell relative flex flex-col justify-between px-5 sm:px-6 md:px-10 pt-10 pb-20 sm:py-12">
        <div className="relative z-20 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="font-mono text-xs md:text-sm text-[var(--m-text-muted)]">
            © 2026 GTBIT Chapter · Guru Tegh Bahadur Institute of Technology, New Delhi · Est. 2024
          </p>
          <a
            href="#main-content"
            className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-1.5 font-mono text-xs md:text-sm font-medium text-[var(--m-text-secondary)] transition-colors hover:text-[var(--m-teal-bright)]"
          >
            Back to top
            <ArrowUp size={14} />
          </a>
        </div>

        {/* Clean typographic finale without boxes or borders */}
        <div className="relative z-0 mt-10 text-center select-none overflow-hidden">
          <p
            className="font-black uppercase tracking-tighter leading-[0.84] text-transparent bg-clip-text bg-gradient-to-b from-white/75 via-[#d8e1f0]/40 to-[var(--color-gr-accent)]/15 text-[clamp(2rem,9.2vw,9.8rem)]"
            aria-label="Geek Room GTBIT"
          >
            GEEKROOM GTBIT
          </p>
        </div>
      </div>
    </footer>
  );
}
