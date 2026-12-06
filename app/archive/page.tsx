/**
 * Geek Room — Archive Page (/archive)
 *
 * The society's history as a three.js "Commit Tunnel": a 3D `git log` the
 * visitor flies through, one commit card per chapter, ending at an
 * uncommitted HEAD with the Join CTA — see components/features/CommitTunnel.tsx.
 * The earlier anime.js timeline (components/features/ArchiveTimeline.tsx) is
 * kept on disk but no longer rendered (2026-12-06).
 *
 * The page uses the homepage's `.gr-pcb` surface inside the
 * `max-w-7xl border-x border-white/60` frame (inside CommitTunnel's stage).
 *
 * CONTENT STATUS: All timeline facts are PLACEHOLDER — sourced from
 * lib/data/society.ts and must be confirmed with the society before
 * launch. Page copy: lib/data/archive.ts. See docs/CONTENT_STATUS.md.
 */

import type { Metadata } from "next";
import CommitTunnel from "@/components/features/CommitTunnel";
import { getSocietyStory } from "@/lib/data/society";

export const metadata: Metadata = {
  title: "Archive",
  description:
    "The history of Geek Room — chapter by chapter, from founding to today.",
};

export default function ArchivePage() {
  const story = getSocietyStory();

  return (
    <div className="relative flex-1 overflow-x-clip">
      <CommitTunnel milestones={story.milestones} />
    </div>
  );
}
