import type { PillarVisualKind, PixelIconName } from "@/lib/types";
import { PixelIcon } from "@/components/ui/MistralUI";

/** Icon + code per visual kind. Exported for reuse by CardPacksSection card art. */
export const VISUAL_ICON_MAP: Record<PillarVisualKind, { icon: PixelIconName; code: string }> = {
  web: { icon: "globe", code: "01" },
  aiml: { icon: "brain", code: "02" },
  dsa: { icon: "code", code: "03" },
  cyber: { icon: "shield", code: "04" },
  design: { icon: "palette", code: "05" },
  social: { icon: "share", code: "06" },
  evm: { icon: "calendar", code: "07" },
  content: { icon: "feather", code: "08" },
  outreach: { icon: "users", code: "09" },
  workshops: { icon: "spark", code: "01" },
  reviews: { icon: "terminal", code: "02" },
  sprints: { icon: "blocks", code: "03" },
  opensource: { icon: "code", code: "04" },
  campus: { icon: "spark", code: "01" },
  founded: { icon: "calendar", code: "02" },
  domains: { icon: "blocks", code: "03" },
  governance: { icon: "users", code: "04" },
};

interface PillarCardVisualProps {
  visual: PillarVisualKind;
  accent: string;
}

/**
 * Renders a clean, high-impact visual header block inside each stacking sub-card
 * with minimal typography and strong icon hierarchy.
 */
export function PillarCardVisual({ visual, accent }: PillarCardVisualProps) {
  const meta = VISUAL_ICON_MAP[visual];

  return (
    <div className="relative flex size-full items-center justify-between overflow-hidden rounded-xl border border-[var(--m-border-strong)] bg-[var(--m-bg-primary)] px-5 py-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(var(--m-border) 1px, transparent 1px), linear-gradient(90deg, var(--m-border) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div
        className="relative z-10 flex size-14 items-center justify-center rounded-xl border border-[var(--m-border-strong)] bg-[var(--m-bg-tertiary)]"
        style={{ color: accent }}
      >
        <PixelIcon name={meta.icon} className="size-7" />
      </div>

      <span
        className="relative z-10 font-mono text-3xl font-black tracking-tight opacity-75"
        style={{ color: accent }}
      >
        {meta.code}
      </span>
    </div>
  );
}
