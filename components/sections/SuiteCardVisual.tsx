import type { DomainShowcaseGroup } from "@/lib/types";
import { PixelIcon } from "@/components/ui/MistralUI";

/**
 * Renders the left architectural panel inside each staggered DomainShowcase card,
 * focusing on bold, legible domain headings and clean blueprint structure.
 */
export function SuiteCardVisual({ group }: { group: DomainShowcaseGroup }) {
  return (
    <div className="relative flex size-full min-h-[160px] md:min-h-[240px] flex-col justify-between overflow-hidden border-b md:border-b-0 md:border-r border-[var(--m-border-strong)] bg-[var(--m-bg-primary)] p-5 sm:p-6 lg:p-7">
      {/* Subtle blueprint grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(var(--m-border) 1px, transparent 1px), linear-gradient(90deg, var(--m-border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Top Icon Badge */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div
          className="flex size-12 items-center justify-center rounded-xl border border-[var(--m-border-strong)] bg-[var(--m-bg-tertiary)]"
          style={{ color: group.progressColor }}
        >
          <PixelIcon name={group.icon} className="size-6" />
        </div>
        <span
          className="font-mono text-xs font-bold uppercase tracking-widest"
          style={{ color: group.progressColor }}
        >
          {group.title}
        </span>
      </div>

      {/* Large, Clean Domain List (Zero Micro-Clutter) */}
      <div className="relative z-10 my-auto flex flex-col gap-4 pt-6">
        {group.domains.map((domain) => (
          <div
            key={domain.name}
            style={{ borderLeftColor: domain.accent }}
            className="border-l-2 pl-4"
          >
            <p className="font-sans text-lg sm:text-xl font-bold leading-snug text-white">
              {domain.name}
            </p>
            <p className="mt-1 font-mono text-xs text-[var(--m-text-muted)]">
              {domain.skills.slice(0, 3).join(" · ")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
