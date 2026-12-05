/**
 * Geek Room — Marquee Strip
 *
 * Mistral-vibe scrolling ticker strip between hero and domains.
 * Infinite horizontal scroll with duplicated content for seamless loop.
 * Shows tech keywords + domain names. Pure CSS animation, no JS.
 */

const ITEMS = [
  "Web Development",
  "AI / Machine Learning",
  "Cybersecurity",
  "DSA & Competitive Programming",
  "Design",
  "Events Management",
  "Social Media",
  "Content Creation",
  "Outreach",
  "GTBIT · New Delhi",
  "Est. 2024",
  "Build. Learn. Belong.",
];

export default function MarqueeStrip() {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 overflow-hidden border-y border-white/[0.07] py-4"
      style={{ background: "rgba(14, 176, 186, 0.04)" }}
    >
      {/* Top gradient edge */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[var(--color-gr-black)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[var(--color-gr-black)] to-transparent" />

      <div
        className="animate-ticker flex whitespace-nowrap"
        style={{ animationDuration: "30s" }}
      >
        {/* Duplicate for seamless loop */}
        {[...ITEMS, ...ITEMS].map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-5 px-5 font-mono text-xs font-semibold uppercase tracking-widest text-white/40"
          >
            {item}
            <span className="size-1 rounded-full bg-[var(--color-gr-accent)] opacity-60 shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}
