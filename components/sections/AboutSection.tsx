/**
 * Geek Room — About Section (Mistral-inspired)
 *
 * Editorial two-column layout with:
 * - Left: large heading, ambient glow orb, society narrative
 * - Right: differentiator cards + goals
 * Clean borders, monospace labels, Mistral-vibe spacing.
 */

import ScrollReveal from "@/components/animations/ScrollReveal";
import { getSocietyStory } from "@/lib/data/society";

export default function AboutSection() {
  const story = getSocietyStory();

  return (
    <section
      aria-label="About Geek Room"
      className="relative z-10 py-28 md:py-36 overflow-hidden"
    >
      {/* Ambient orb — far left */}
      <div
        aria-hidden="true"
        className="orb-1 pointer-events-none absolute -left-64 top-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full opacity-[0.07] blur-3xl"
        style={{ background: "radial-gradient(circle, var(--color-gr-accent) 0%, transparent 70%)" }}
      />

      {/* Top rule */}
      <div className="gradient-divider mb-20" aria-hidden="true" />

      <div className="container-gr">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-28 items-start">

          {/* ── Left column ── */}
          <ScrollReveal threshold={0.08}>
            <div className="sticky top-28">
              <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--color-gr-accent)] mb-5">
                {story.eyebrow}
              </p>

              <h2 className="text-[clamp(2rem,4.5vw,3.4rem)] font-black leading-[1.05] tracking-[-0.03em] text-white">
                {story.heading}
              </h2>

              <p className="mt-6 text-base leading-relaxed text-white/55 max-w-md">
                {story.intro}
              </p>

              {/* Key fact chips */}
              <div className="mt-10 flex flex-wrap gap-3">
                {[
                  { label: "Campus", value: "GTBIT, New Delhi" },
                  { label: "Chapter type", value: "Student-led" },
                  { label: "Founded", value: "2024" },
                ].map((f) => (
                  <div
                    key={f.label}
                    className="rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-2.5 backdrop-blur-sm"
                  >
                    <p className="font-mono text-[9px] uppercase tracking-widest text-white/30 mb-0.5">
                      {f.label}
                    </p>
                    <p className="font-semibold text-sm text-white/80">{f.value}</p>
                  </div>
                ))}
              </div>

              {/* Differentiators — Mistral-style bullet rows */}
              <div className="mt-12 space-y-6 border-t border-white/[0.07] pt-10">
                {story.differentiators.map((d, i) => (
                  <div key={d.title} className="flex gap-4">
                    <span
                      className="font-mono text-xs text-[var(--color-gr-accent)] mt-0.5 shrink-0 select-none"
                      aria-hidden="true"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-semibold text-sm text-white/90">{d.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-white/45">{d.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>

          {/* ── Right column — Goals grid ── */}
          <ScrollReveal stagger={0.1} delay={0.1} threshold={0.06}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {story.goals.map((goal, i) => {
                const symbols = ["◆", "◈", "◇", "◉"];
                return (
                  <article
                    key={goal.title}
                    className="group relative rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 hover:border-white/[0.16] hover:bg-white/[0.055] transition-all duration-300"
                  >
                    {/* Top hairline on hover */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-px rounded-t-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent, var(--color-gr-accent), transparent)",
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="block font-mono text-xl text-[var(--color-gr-accent)] mb-4 opacity-70"
                    >
                      {symbols[i % symbols.length]}
                    </span>
                    <h3 className="font-bold text-sm text-white/90 leading-snug">
                      {goal.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/45">
                      {goal.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
