/**
 * Geek Room — Mistral "Go Deeper." 3-Column Architectural Cards Section
 *
 * High-contrast color-coded cards with rich surface depth, larger white titles,
 * bright body text, and crisp call-to-action links.
 */

import Link from "next/link";
import { goDeeperCards } from "@/lib/data/mistralHome";
import { PixelIcon } from "@/components/ui/MistralUI";

const CARD_ACCENTS = [
  "var(--m-teal-bright)",
  "var(--m-yellow)",
  "var(--m-orange)",
];

export default function GoDeeperSection() {
  return (
    <section
      aria-label="Go deeper into Geek Room"
      className="relative z-10 bg-[var(--m-bg-primary)] pt-10 lg:pt-14"
    >
      {/* Headline */}
      <div className="mistral-shell border-x border-[var(--m-border)] px-6 lg:px-10 pt-8 pb-8 lg:pb-10">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--m-teal-bright)] block mb-2">
          Next Steps
        </span>
        <h2 className="text-m-h3 text-white">Go deeper.</h2>
      </div>

      {/* 3-Column Divided Architectural Grid */}
      <div className="border-t border-[var(--m-border)]">
        <div className="mistral-shell grid grid-cols-1 lg:grid-cols-3 border-x border-[var(--m-border)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--m-border)]">
          {goDeeperCards.map((card, idx) => {
            const accent = CARD_ACCENTS[idx % CARD_ACCENTS.length];
            return (
              <Link
                key={card.id}
                href={card.href}
                className="m-card-surface group relative flex flex-col justify-between gap-14 lg:gap-24 p-6 md:p-10 text-white transition-all duration-300"
              >
                {/* Top glow accent bar */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 opacity-60 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ backgroundColor: accent }}
                />

                {/* Top corner intersection dot */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-[2px] -left-[2px] size-1.5 bg-[var(--m-border-strong)] transition-colors group-hover:bg-white"
                />

                <div className="flex flex-col gap-5">
                  <div className="flex items-center justify-between">
                    <div
                      className="flex size-11 items-center justify-center rounded-lg border border-[var(--m-border-strong)] bg-[var(--m-bg-tertiary)] transition-transform duration-300 group-hover:scale-105"
                      style={{ color: accent }}
                    >
                      <PixelIcon name={card.icon} className="size-5" />
                    </div>
                    <span className="font-mono text-xs font-semibold tracking-widest" style={{ color: accent }}>
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="text-m-h4 text-white">{card.title}</h3>
                </div>

                <div className="flex flex-col gap-5">
                  <p className="text-sm md:text-base leading-relaxed text-[var(--m-text-muted)]">
                    {card.description}
                  </p>
                  <span
                    className="inline-flex items-center gap-2 font-mono text-xs md:text-sm font-semibold uppercase tracking-wider transition-colors"
                    style={{ color: accent }}
                  >
                    {card.linkLabel}
                    <PixelIcon
                      name="arrowRight"
                      className="size-4 transition-transform duration-300 group-hover:translate-x-1.5"
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Signature Mistral sunset bar separating main page from minimal open footer */}
      <div className="sunset-stripe w-full" aria-hidden="true" />
    </section>
  );
}
