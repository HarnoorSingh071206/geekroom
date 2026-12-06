/**
 * Geek Room — Join page content (/join)
 *
 * Moved out of app/join/page.tsx on 2026-12-06 (content lives in lib/data/).
 * Text is unchanged from the original page. Social links are in
 * lib/data/config.ts and are still PLACEHOLDER ("#").
 *
 * CONTENT STATUS: no form backend is configured, so the interest form stays
 * disabled. Integrate a verified form service before enabling it
 * (see docs/CONTENT_STATUS.md).
 */

import type { JoinPageCopy } from "@/lib/types";

export const joinCopy: JoinPageCopy = {
  backLabel: "Home",
  kicker: "Be part of it",
  heading: "Join Geek Room",
  intro:
    "Geek Room is open to every student who's curious about technology. You don't need to be an expert — just willing to explore and contribute.",
  heroCtaLabel: "Join the community",
  heroCtaHref: "#community",
  spinHint: "Drag to spin",
  stepsHeading: "How to join",
  steps: [
    {
      title: "Join our community channels",
      description: "Connect via Discord or Instagram to get started and stay updated.",
    },
    {
      title: "Explore the teams",
      description: "Browse our active teams and find one that matches your interests.",
    },
    {
      title: "Attend an event or session",
      description: "Join a workshop, hackathon, or weekly session to meet the community.",
    },
    {
      title: "Start building",
      description: "Contribute to a project, participate in challenges, or propose something new.",
    },
  ],
  audienceHeading: "Who can join?",
  audiences: [
    {
      label: "Beginners",
      description: "If you've written your first line of code — or are about to — you belong here.",
    },
    {
      label: "Builders",
      description: "If you have projects you want to work on with people who get it.",
    },
    {
      label: "Explorers",
      description: "If you're not sure what to focus on yet and want to try different things.",
    },
  ],
  findUsHeading: "Find us",
  comingSoonLabel: "coming soon",
  formHeading: "Interest form",
  formBody:
    "An interest form for registering your details and preferred team will be available here once the submission endpoint is configured.",
  formStatus: "Status: pending form integration",
  formFallbackLead: "In the meantime, reach out directly through",
  formFallbackLink: "our community channels",
  teamsCtaLabel: "Explore the teams",
  teamsCtaHref: "/teams",
};
