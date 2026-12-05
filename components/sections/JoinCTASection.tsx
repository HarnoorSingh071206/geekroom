/**
 * Geek Room — Join CTA Section (Mistral-inspired)
 *
 * Full-width dark panel with large centered headline, ambient orbs,
 * sunset stripe accent — replicates Mistral's closing CTA vibe.
 * Clean, high-contrast, editorial.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ScrollReveal from "@/components/animations/ScrollReveal";

export default function JoinCTASection() {
  return (
    <section
      aria-label="Join Geek Room"
      className="relative z-10 overflow-hidden"
    >
      {/* Top rule */}
      <div className="gradient-divider" aria-hidden="true" />

      {/* Ambient orb blobs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="orb-1 absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[700px] rounded-full opacity-[0.1] blur-3xl"
          style={{ background: "radial-gradient(circle, var(--color-gr-accent) 0%, transparent 70%)" }}
        />
        <div
          className="orb-2 absolute top-10 right-10 w-[300px] h-[300px] rounded-full opacity-[0.08] blur-3xl"
          style={{ background: "radial-gradient(circle, var(--color-gr-accent-2) 0%, transparent 70%)" }}
        />
      </div>

      <div className="container-gr py-28 md:py-40">
        <ScrollReveal threshold={0.15}>
          <div className="mx-auto max-w-3xl text-center">
            {/* Eyebrow */}
            <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-gr-accent)] mb-7">
              Geek Room — GTBIT Chapter
            </p>

            {/* Big headline */}
            <h2 className="text-[clamp(2.4rem,6vw,5.5rem)] font-black leading-[0.95] tracking-[-0.04em] text-white">
              Curiosity is the only{" "}
              <span
                className="animate-gradient-text bg-gradient-to-r from-[var(--color-gr-accent)] via-[#f4a62a] to-[var(--color-gr-accent-2)] bg-clip-text text-transparent"
              >
                entry requirement.
              </span>
            </h2>

            <p className="mt-7 text-lg text-white/50 leading-relaxed max-w-xl mx-auto">
              Whether you&apos;re writing your first line of code or shipping
              production software — there&apos;s a domain for you, and a team
              that will meet you where you are.
            </p>

            {/* CTAs */}
            <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/join"
                className="inline-flex items-center gap-2.5 rounded-full bg-white px-8 py-3.5 font-mono text-[13px] font-bold uppercase tracking-wider text-black transition-all duration-200 hover:bg-neutral-100 hover:-translate-y-0.5 hover:shadow-xl cursor-pointer"
              >
                Join Geek Room
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/teams"
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.18] bg-white/[0.04] px-8 py-3.5 font-mono text-[13px] font-bold uppercase tracking-wider text-white/80 backdrop-blur-sm transition-all duration-200 hover:border-white/40 hover:text-white hover:-translate-y-0.5 cursor-pointer"
              >
                Meet the teams
              </Link>
            </div>

            {/* Attribution */}
            <p className="mt-10 font-mono text-xs text-white/25">
              A student society of{" "}
              <span className="text-white/40">
                Guru Tegh Bahadur Institute of Technology
              </span>{" "}
              · New Delhi
            </p>
          </div>
        </ScrollReveal>
      </div>

      {/* Mistral signature: sunset stripe at bottom of section */}
      <div className="sunset-stripe" aria-hidden="true" />
    </section>
  );
}
