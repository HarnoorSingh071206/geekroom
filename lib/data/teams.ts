/**
 * Geek Room — Team Data
 *
 * CONTENT STATUS: All team information is PLACEHOLDER.
 * Real team names, leads, bios, and links must be confirmed
 * by the Web Development Lead before launch.
 *
 * See docs/CONTENT_STATUS.md for full content checklist.
 *
 * To add a team: copy the shape below and add to the teams array.
 * Set active: false for teams that are not yet operational.
 */

import type { Team, TeamMember } from "@/lib/types";

/**
 * ── GEEK ROOM GTBIT — TEAM ROSTER (PRESIDENT, LEADS & CO-LEADS) ──────────────
 * Replace placeholder entries below when member names, photos, and intros arrive:
 * 1. Put portrait photos in `/public/images/team/` (e.g. `/images/team/president.jpg`).
 * 2. Replace bracketed strings (`"[...]"`) with real names, intros, and focuses.
 * 3. Add verified `github`, `linkedin`, or `twitter` URLs in `links`.
 */
const OVAL_PALETTE = [
  "#8db7bc", // sage-teal
  "#e7c786", // warm sand amber
  "#caa085", // terracotta tan
  "#d2d5e8", // soft cool mist
] as const;

export const teamRoster: TeamMember[] = [
  // ── Executive Bracket: President & Vice President (2) ──────────────────
  {
    id: "president",
    name: "[President Name]", // PLACEHOLDER — replace with President's full name
    role: "President",
    category: "executive",
    domain: "Executive · Geek Room GTBIT",
    avatarUrl: null, // PLACEHOLDER — e.g. "/images/team/president.jpg"
    backdropColor: OVAL_PALETTE[0],
    intro: "[Add the President's introduction here.]", // PLACEHOLDER
    focus: "[Leading Geek Room GTBIT across all 9 technical and non-technical domains.]", // PLACEHOLDER
    links: {},
  },
  {
    id: "vice-president",
    name: "[Vice President Name]", // PLACEHOLDER — replace with Vice President's full name
    role: "Vice President",
    category: "executive",
    domain: "Executive · Geek Room GTBIT",
    avatarUrl: null, // PLACEHOLDER — e.g. "/images/team/vice-president.jpg"
    backdropColor: OVAL_PALETTE[1],
    intro: "[Add the Vice President's introduction here.]", // PLACEHOLDER
    focus: "[Co-leading chapter operations, domain coordination, and campus initiatives.]", // PLACEHOLDER
    links: {},
  },

  // ── Technical Domain Leads (4) ─────────────────────────────────────────
  {
    id: "lead-web-dev",
    name: "[Web Dev Lead Name]",
    role: "Web Development Lead",
    category: "lead",
    domain: "Web Development",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[0],
    intro: "[Add the Web Development Lead's introduction here.]",
    focus: "[Frontend, full-stack architecture, and Geek Room web platform.]",
    links: {},
  },
  {
    id: "lead-ai-ml",
    name: "[AI / ML Lead Name]",
    role: "AI / ML Lead",
    category: "lead",
    domain: "AI / Machine Learning",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[1],
    intro: "[Add the AI / ML Lead's introduction here.]",
    focus: "[Deep learning, LLM workflows, and applied ML workshops.]",
    links: {},
  },
  {
    id: "lead-dsa-cp",
    name: "[DSA & CP Lead Name]",
    role: "DSA & CP Lead",
    category: "lead",
    domain: "DSA & Competitive Programming",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[2],
    intro: "[Add the DSA & CP Lead's introduction here.]",
    focus: "[Algorithms, problem-solving sessions, and contest prep.]",
    links: {},
  },
  {
    id: "lead-cybersecurity",
    name: "[Cybersecurity Lead Name]",
    role: "Cybersecurity Lead",
    category: "lead",
    domain: "Cybersecurity",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[3],
    intro: "[Add the Cybersecurity Lead's introduction here.]",
    focus: "[Ethical hacking, CTFs, and network defense.]",
    links: {},
  },

  // ── Non-Tech & Creative Domain Leads (5) ───────────────────────────────
  {
    id: "lead-design",
    name: "[Design Lead Name]",
    role: "Design Lead",
    category: "lead",
    domain: "Design",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[0],
    intro: "[Add the Design Lead's introduction here.]",
    focus: "[UI/UX, visual systems, posters, and brand direction.]",
    links: {},
  },
  {
    id: "lead-social-media",
    name: "[Social Media Lead Name]",
    role: "Social Media Lead",
    category: "lead",
    domain: "Social Media",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[1],
    intro: "[Add the Social Media Lead's introduction here.]",
    focus: "[Reels, campus storytelling, and digital presence.]",
    links: {},
  },
  {
    id: "lead-evm",
    name: "[Events Management Lead Name]",
    role: "Events Management Lead",
    category: "lead",
    domain: "Events Management (EVM)",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[2],
    intro: "[Add the EVM Lead's introduction here.]",
    focus: "[Stage flow, workshops, logistics, and campus event ops.]",
    links: {},
  },
  {
    id: "lead-content",
    name: "[Content Lead Name]",
    role: "Content Lead",
    category: "lead",
    domain: "Content",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[3],
    intro: "[Add the Content Lead's introduction here.]",
    focus: "[Technical writing, announcements, and editorial copy.]",
    links: {},
  },
  {
    id: "lead-outreach",
    name: "[Outreach Lead Name]",
    role: "Outreach Lead",
    category: "lead",
    domain: "Outreach",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[0],
    intro: "[Add the Outreach Lead's introduction here.]",
    focus: "[Collaborations, speakers, sponsors, and campus PR.]",
    links: {},
  },

  // ── Domain Co-Leads (9) ────────────────────────────────────────────────
  {
    id: "colead-web-dev",
    name: "[Web Dev Co-Lead Name]",
    role: "Web Development Co-Lead",
    category: "co-lead",
    domain: "Web Development",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[0],
    intro: "[Add the Web Development Co-Lead's introduction here.]",
    focus: "[Supporting full-stack builds and peer code reviews.]",
    links: {},
  },
  {
    id: "colead-ai-ml",
    name: "[AI / ML Co-Lead Name]",
    role: "AI / ML Co-Lead",
    category: "co-lead",
    domain: "AI / Machine Learning",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[1],
    intro: "[Add the AI / ML Co-Lead's introduction here.]",
    focus: "[Co-leading ML experiments and study groups.]",
    links: {},
  },
  {
    id: "colead-dsa-cp",
    name: "[DSA & CP Co-Lead Name]",
    role: "DSA & CP Co-Lead",
    category: "co-lead",
    domain: "DSA & Competitive Programming",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[2],
    intro: "[Add the DSA & CP Co-Lead's introduction here.]",
    focus: "[Guiding weekly problem sets and mock contests.]",
    links: {},
  },
  {
    id: "colead-cybersecurity",
    name: "[Cybersecurity Co-Lead Name]",
    role: "Cybersecurity Co-Lead",
    category: "co-lead",
    domain: "Cybersecurity",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[3],
    intro: "[Add the Cybersecurity Co-Lead's introduction here.]",
    focus: "[Co-running CTF nights and security walkthroughs.]",
    links: {},
  },
  {
    id: "colead-design",
    name: "[Design Co-Lead Name]",
    role: "Design Co-Lead",
    category: "co-lead",
    domain: "Design",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[0],
    intro: "[Add the Design Co-Lead's introduction here.]",
    focus: "[Event graphics, motion assets, and Figma kits.]",
    links: {},
  },
  {
    id: "colead-social-media",
    name: "[Social Media Co-Lead Name]",
    role: "Social Media Co-Lead",
    category: "co-lead",
    domain: "Social Media",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[1],
    intro: "[Add the Social Media Co-Lead's introduction here.]",
    focus: "[Campaign production and campus community highlights.]",
    links: {},
  },
  {
    id: "colead-evm",
    name: "[Events Management Co-Lead Name]",
    role: "Events Management Co-Lead",
    category: "co-lead",
    domain: "Events Management (EVM)",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[2],
    intro: "[Add the EVM Co-Lead's introduction here.]",
    focus: "[Venue coordination, scheduling, and speaker support.]",
    links: {},
  },
  {
    id: "colead-content",
    name: "[Content Co-Lead Name]",
    role: "Content Co-Lead",
    category: "co-lead",
    domain: "Content",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[3],
    intro: "[Add the Content Co-Lead's introduction here.]",
    focus: "[Editorial stories, event recaps, and technical blogs.]",
    links: {},
  },
  {
    id: "colead-outreach",
    name: "[Outreach Co-Lead Name]",
    role: "Outreach Co-Lead",
    category: "co-lead",
    domain: "Outreach",
    avatarUrl: null,
    backdropColor: OVAL_PALETTE[0],
    intro: "[Add the Outreach Co-Lead's introduction here.]",
    focus: "[Inter-college invites and partner relations.]",
    links: {},
  },
];

export const teams: Team[] = [
  {
    id: "web-development",
    name: "Web Development",
    tagline: "Build the web you imagine.",
    description:
      "The web team works on everything from static sites to full-stack applications. We explore React, Next.js, Node.js, design systems, and whatever the web throws at us next.",
    color: "var(--color-gr-accent)",
    icon: "Globe",
    active: true,
    skills: ["React", "Next.js", "TypeScript", "Node.js", "Tailwind CSS"],
    lead: {
      id: "lead-webdev",
      name: "[Team Lead Name]", // PLACEHOLDER — replace with actual name
      role: "Web Development Lead",
      avatarUrl: null, // PLACEHOLDER — add photo to /public/images/leads/
      bio: "[A short bio about the lead's background and interests.]", // PLACEHOLDER
      focus: "[Current team focus area, e.g. 'Building the Geek Room website and exploring Next.js 15.']", // PLACEHOLDER
      welcomeNote:
        "Whether you've built your first HTML page or deployed production apps, there's a place for you here. We learn together.",
      links: {
        github: undefined,   // PLACEHOLDER — add verified link
        linkedin: undefined, // PLACEHOLDER — add verified link
      },
    },
  },
  {
    id: "ai-ml",
    name: "AI / ML",
    tagline: "Teach machines. Ask better questions.",
    description:
      "The AI/ML team explores machine learning, data science, and applied AI. We run experiments, read papers, build models, and try to understand what intelligence actually means.",
    color: "#60a5fa",
    icon: "Brain",
    active: true,
    skills: ["Python", "PyTorch", "scikit-learn", "Jupyter", "Data Analysis"],
    lead: {
      id: "lead-aiml",
      name: "[Team Lead Name]", // PLACEHOLDER
      role: "AI/ML Lead",
      avatarUrl: null,
      bio: "[Lead bio.]", // PLACEHOLDER
      focus: "[Current focus.]", // PLACEHOLDER
      welcomeNote:
        "No PhD required. Curiosity and patience are the only prerequisites.",
      links: {},
    },
  },
  {
    id: "competitive-programming",
    name: "Competitive Programming",
    tagline: "Train your problem-solving muscle.",
    description:
      "The CP team sharpens algorithmic thinking through regular practice, contests, and structured problem-solving sessions. We participate in Codeforces, LeetCode, and intercollegiate competitions.",
    color: "#f87171",
    icon: "Trophy",
    active: true,
    skills: ["C++", "Python", "Algorithms", "Data Structures", "Graph Theory"],
    lead: {
      id: "lead-cp",
      name: "[Team Lead Name]", // PLACEHOLDER
      role: "Competitive Programming Lead",
      avatarUrl: null,
      bio: "[Lead bio.]", // PLACEHOLDER
      focus: "[Current focus.]", // PLACEHOLDER
      welcomeNote:
        "Start from scratch, solve one problem a day. In six months you'll surprise yourself.",
      links: {},
    },
  },
  {
    id: "app-development",
    name: "App Development",
    tagline: "Ship apps people actually use.",
    description:
      "The app team builds mobile and cross-platform applications. We work with React Native, Flutter, and native Android/iOS development depending on the project.",
    color: "#c084fc",
    icon: "Smartphone",
    active: true,
    skills: ["React Native", "Flutter", "Firebase", "Expo", "UI/UX"],
    lead: {
      id: "lead-app",
      name: "[Team Lead Name]", // PLACEHOLDER
      role: "App Development Lead",
      avatarUrl: null,
      bio: "[Lead bio.]", // PLACEHOLDER
      focus: "[Current focus.]", // PLACEHOLDER
      welcomeNote:
        "The best way to learn app development is to ship something — no matter how small.",
      links: {},
    },
  },
  {
    id: "cybersecurity",
    name: "Cybersecurity",
    tagline: "Think like an attacker. Build like a defender.",
    description:
      "The security team explores ethical hacking, CTF competitions, network security, and secure software practices. We learn to break things so we can build them better.",
    color: "#fbbf24",
    icon: "Shield",
    active: false, // PLACEHOLDER — confirm whether this team is active
    skills: ["CTF", "Linux", "Networking", "Python", "OWASP"],
    lead: null, // PLACEHOLDER — assign when lead is confirmed
  },
  {
    id: "open-source",
    name: "Open Source",
    tagline: "Contribute to software the world uses.",
    description:
      "The open source team guides members toward making their first contributions to real open source projects. We participate in Hacktoberfest, GSOC, and other community programs.",
    color: "#34d399",
    icon: "GitBranch",
    active: false, // PLACEHOLDER — confirm whether this team is active
    skills: ["Git", "GitHub", "Code Review", "Documentation", "Any Stack"],
    lead: null, // PLACEHOLDER
  },
];

export function getActiveTeams(): Team[] {
  return teams.filter((t) => t.active);
}

export function getTeamById(id: string): Team | undefined {
  return teams.find((t) => t.id === id);
}
