/**
 * Geek Room — Archive page copy (/archive)
 *
 * UI text for the Commit Tunnel (components/features/CommitTunnel.tsx).
 * The chapters themselves come from `societyStory.milestones`
 * (lib/data/society.ts) — most of those facts are still PLACEHOLDER and are
 * listed in docs/CONTENT_STATUS.md. Nothing here states a historical fact.
 */

import type { ArchiveCopy } from "@/lib/types";

export const archiveCopy: ArchiveCopy = {
  backLabel: "Home",
  kicker: "The Archive",
  headingLead: "A history written in",
  headingAccent: "code.",
  intro:
    "The timeline of Geek Room, stored the way builders store everything: as commits. Move down the branch, chapter by chapter, to the one that hasn't been written yet.",
  scrollHint: "Scroll to move through the chapters",
  pickHint: "Pick a chapter",
  headLabel: "HEAD",
  headTitle: "Next chapter",
  headStatus: "uncommitted",
  closingNote:
    "The next chapter is unwritten — it gets written by the people who show up.",
  ctaLabel: "Be part of the next chapter",
  ctaHref: "/join",
};
