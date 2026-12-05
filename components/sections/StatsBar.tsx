/**
 * Geek Room — Stats Row (Mistral-vibe)
 *
 * Large number stats in a horizontal flex row — like Mistral's key metrics strip.
 * Clean, monospaced, divider-separated.
 *
 * CONTENT STATUS: Member count + events are PLACEHOLDER.
 */

import ScrollReveal from "@/components/animations/ScrollReveal";

const STATS = [
  { value: "2024", label: "Founded", sub: "GTBIT, New Delhi" },
  { value: "9", label: "Active Domains", sub: "4 Tech · 5 Non-Tech" },
  { value: "150+", label: "Members", sub: "and growing" }, // PLACEHOLDER
  { value: "10+", label: "Events Hosted", sub: "workshops & hackathons" }, // PLACEHOLDER
];

export default function StatsBar() {
  return (
    <section aria-label="Geek Room key numbers" className="relative z-10 py-20 md:py-28">
      {/* Full-width gradient divider top — Mistral signature */}
      <div className="gradient-divider mb-16 md:mb-20" aria-hidden="true" />

      <div className="container-gr">
        <ScrollReveal stagger={0.1} threshold={0.1}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-y-12 gap-x-6">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col gap-1.5">
                <span className="font-black text-[clamp(2.6rem,5vw,4rem)] leading-none tracking-[-0.04em] text-white">
                  {s.value}
                </span>
                <span className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-[var(--color-gr-accent)]">
                  {s.label}
                </span>
                <span className="font-mono text-xs text-white/35">{s.sub}</span>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>

      <div className="gradient-divider mt-16 md:mt-20" aria-hidden="true" />
    </section>
  );
}
