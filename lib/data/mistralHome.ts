/**
 * Geek Room — Homepage Architecture Data (Mistral.ai Layout)
 *
 * All content reflects verified Geek Room facts:
 * - Tech society of Guru Tegh Bahadur Institute of Technology (GTBIT), New Delhi
 * - Founded in 2024
 * - Tech domains: Web Dev, AI/ML, DSA & Competitive Programming, Cybersecurity
 * - Non-tech domains: Design, Social Media, Events Management (EVM), Content, Outreach
 * - Teams page awaits lead & president photographs and paragraphs (to be added cleanly when supplied)
 *
 * CONTENT STATUS: Verified structural society information.
 * No fabricated member metrics, fake event counts, or external corporate clients.
 */

import type {
  ProofForgeCopy,
  SquadForgeCopy,
  CardPacksCopy,
  DomainShowcaseGroup,
  GoDeeperCard,
  MarqueeTile,
  PillarSectionItem,
  RazorpayPillarItem,
  SkillCircuitCopy,
  SkillCityCopy,
  StringNodeItem,
} from "@/lib/types";

export const marqueeTiles: MarqueeTile[] = [
  { id: "gtbit", index: "00", name: "GTBIT · Est. 2024", category: "chapter", icon: "spark", accent: "var(--color-gr-accent)" },
  { id: "web-dev", index: "01", name: "Web Dev", category: "tech", icon: "globe", accent: "var(--m-yellow)" },
  { id: "ai-ml", index: "02", name: "AI / ML", category: "tech", icon: "brain", accent: "var(--m-tangerine)" },
  { id: "dsa", index: "03", name: "DSA & CP", category: "tech", icon: "code", accent: "var(--m-orange)" },
  { id: "cybersec", index: "04", name: "Cybersecurity", category: "tech", icon: "shield", accent: "var(--m-red)" },
  { id: "design", index: "05", name: "Design", category: "non-tech", icon: "palette", accent: "var(--color-gr-accent)" },
  { id: "social", index: "06", name: "Social Media", category: "non-tech", icon: "share", accent: "var(--m-yellow)" },
  { id: "evm", index: "07", name: "Events (EVM)", category: "non-tech", icon: "calendar", accent: "var(--m-tangerine)" },
  { id: "content", index: "08", name: "Content", category: "non-tech", icon: "feather", accent: "var(--m-orange)" },
  { id: "outreach", index: "09", name: "Outreach", category: "non-tech", icon: "users", accent: "var(--color-gr-accent)" },
];

export const stringNodes: StringNodeItem[] = [
  { id: "n1", label: "Web architecture", highlighted: false },
  { id: "n2", label: "AI & ML systems", highlighted: true, icon: "brain", accent: "var(--m-tangerine)" },
  { id: "n3", label: "Problem solving", highlighted: false },
  { id: "n4", label: "DSA & contests", highlighted: true, icon: "code", accent: "var(--m-orange)" },
  { id: "n5", label: "Cyber defense", highlighted: true, icon: "shield", accent: "var(--m-red)" },
  { id: "n6", label: "Visual design", highlighted: false },
  { id: "n7", label: "Content craft", highlighted: false },
  { id: "n8", label: "Open-source culture", highlighted: true, icon: "terminal", accent: "var(--color-gr-accent)" },
  { id: "n9", label: "Full-stack web", highlighted: true, icon: "globe", accent: "var(--m-yellow)" },
  { id: "n10", label: "Events & stage", highlighted: false },
  { id: "n11", label: "Social & outreach", highlighted: false },
];

/** Copy for the Skill Circuit section (components/sections/SkillCircuitSection.tsx), which uses `stringNodes` as its chips. */
export const skillCircuitCopy: SkillCircuitCopy = {
  kicker: "// skill circuit",
  heading: "Every skill connects when you build together.",
  poweringHint: "scroll to power the board",
  linkedHint: "all skills linked. pick any two to connect them",
  pickSecondHint: "now pick a second skill",
};

/** Copy for the Skill City section (components/sections/SkillCitySection.tsx), which uses `stringNodes` as its buildings. */
export const skillCityCopy: SkillCityCopy = {
  kicker: "// skill city",
  heading: "Every skill connects when you build together.",
  buildingHint: "scroll to build the city",
  builtHint: "city online. pick a skill to trace its link",
};

export const pillarSections: PillarSectionItem[] = [
  {
    id: "pillar-tech",
    navLabel: "Technical Domains",
    heading: "We build depth in code. You own the craft.",
    description:
      "Four dedicated technical teams — Web Development, AI/ML, DSA, and Cybersecurity — focused on shipping real software, solving algorithmic problems, and learning together beyond classroom syllabi.",
    ctaLabel: "Explore Tech Teams",
    ctaHref: "/teams",
    diagramType: "flow-grid",
    highlights: ["Web Development", "AI / Machine Learning", "DSA & Competitive Programming", "Cybersecurity"],
  },
  {
    id: "pillar-creative",
    navLabel: "Non-Tech & Creative",
    heading: "Design, content, stage, and reach — built as one.",
    description:
      "Great communities don't run on code alone. Five creative and operational teams — Design, Social Media, Events Management (EVM), Content, and Outreach — shape Geek Room's visual identity and campus presence.",
    ctaLabel: "See How Teams Work",
    ctaHref: "/teams",
    diagramType: "markitecture",
    highlights: ["Design", "Social Media", "Events (EVM)", "Content", "Outreach"],
  },
  {
    id: "pillar-events",
    navLabel: "Workshops & Shipping",
    heading: "Learn by building. Ship in public at GTBIT.",
    description:
      "From hands-on build jams and peer code reviews to campus-wide tech sessions, Geek Room turns curiosity into working prototypes, open repositories, and team-first momentum.",
    ctaLabel: "Explore Events",
    ctaHref: "/events",
    secondaryCtaLabel: "Browse Projects",
    secondaryCtaHref: "/projects",
    diagramType: "bento-cascade",
    highlights: ["Hands-on Sessions", "Team Roadmaps", "Peer Mentorship", "Live Builds"],
  },
  {
    id: "pillar-chapter",
    navLabel: "GTBIT Est. 2024",
    heading: "Born at GTBIT in 2024. Open to every curious mind.",
    description:
      "Founded by students at Guru Tegh Bahadur Institute of Technology in 2024, Geek Room brings first-year explorers and senior builders into the same room — zero gatekeeping, real ownership.",
    ctaLabel: "Join Geek Room",
    ctaHref: "/join",
    secondaryCtaLabel: "Read Our Archive",
    secondaryCtaHref: "/archive",
    diagramType: "gtbit-chapter",
    highlights: ["Founded 2024", "GTBIT, New Delhi", "9 Active Domains", "Student-Led Chapter"],
  },
];

/** Header copy for the Builder Card Packs section (components/sections/CardPacksSection.tsx), which renders `razorpayPillars` as packs. */
export const cardPacksCopy: CardPacksCopy = {
  kicker: "All 9 GTBIT Domains & Culture",
  headingLead: "The all-in-one",
  headingAccent: "builder collective",
  headingTail: "you’ve been looking for.",
  jumpLabel: "With Geek Room, you can:",
};

export const razorpayPillars: RazorpayPillarItem[] = [
  {
    id: "pillar-tech",
    index: "01",
    navLabel: "Technical Domains",
    shortLabel: "Technical",
    badge: "4 Tracks",
    accent: "var(--m-teal-bright)",
    heading: "Technical Domains",
    subtitle: "Four engineering tracks shipping real software and systems.",
    ctaLabel: "Explore Tech Teams",
    ctaHref: "/teams",
    cards: [
      {
        id: "web-dev",
        tag: "01",
        title: "Web Development",
        description: "Full-stack React, Next.js, and campus web builds.",
        visual: "web",
        accent: "var(--m-yellow)",
        primaryCtaLabel: "Join Track",
        primaryCtaHref: "/join",
      },
      {
        id: "ai-ml",
        tag: "02",
        title: "AI / Machine Learning",
        description: "Neural nets, NLP, vision, and hands-on ML.",
        visual: "aiml",
        accent: "var(--m-tangerine)",
        primaryCtaLabel: "Join Track",
        primaryCtaHref: "/join",
      },
      {
        id: "dsa",
        tag: "03",
        title: "DSA & CP",
        description: "Algorithms, graph patterns, and contest prep.",
        visual: "dsa",
        accent: "var(--m-orange)",
        primaryCtaLabel: "Join Track",
        primaryCtaHref: "/join",
      },
      {
        id: "cybersec",
        tag: "04",
        title: "Cybersecurity",
        description: "CTFs, web security, and defensive systems.",
        visual: "cyber",
        accent: "var(--m-red)",
        primaryCtaLabel: "Join Track",
        primaryCtaHref: "/join",
      },
    ],
  },
  {
    id: "pillar-creative",
    index: "02",
    navLabel: "Non-Tech & Creative",
    shortLabel: "Creative",
    badge: "5 Teams",
    accent: "var(--m-yellow)",
    heading: "Non-Tech & Creative",
    subtitle: "Five creative wings powering identity, media, and campus events.",
    ctaLabel: "See Creative Teams",
    ctaHref: "/teams",
    filterTabs: ["All Teams", "Brand & Media", "Events & Outreach"],
    cards: [
      {
        id: "design",
        tag: "05",
        title: "Design",
        description: "UI/UX systems, posters, and brand identity.",
        categoryGroup: "Brand & Media",
        visual: "design",
        accent: "var(--color-gr-accent)",
        primaryCtaLabel: "Join Design",
        primaryCtaHref: "/join",
      },
      {
        id: "social",
        tag: "06",
        title: "Social Media",
        description: "Reels, campaigns, and campus storytelling.",
        categoryGroup: "Brand & Media",
        visual: "social",
        accent: "var(--m-yellow)",
        primaryCtaLabel: "Join Social",
        primaryCtaHref: "/join",
      },
      {
        id: "evm",
        tag: "07",
        title: "Events (EVM)",
        description: "Stage flow, logistics, and live execution.",
        categoryGroup: "Events & Outreach",
        visual: "evm",
        accent: "var(--m-tangerine)",
        primaryCtaLabel: "Join EVM",
        primaryCtaHref: "/join",
      },
      {
        id: "content",
        tag: "08",
        title: "Content",
        description: "Tech blogs, copywriting, and editorial voice.",
        categoryGroup: "Brand & Media",
        visual: "content",
        accent: "var(--m-orange)",
        primaryCtaLabel: "Join Content",
        primaryCtaHref: "/join",
      },
      {
        id: "outreach",
        tag: "09",
        title: "Outreach",
        description: "Partnerships, speakers, and inter-college growth.",
        categoryGroup: "Events & Outreach",
        visual: "outreach",
        accent: "var(--m-teal-bright)",
        primaryCtaLabel: "Join Outreach",
        primaryCtaHref: "/join",
      },
    ],
  },
  {
    id: "pillar-events",
    index: "03",
    navLabel: "Workshops & Shipping",
    shortLabel: "Workshops",
    badge: "Build",
    accent: "var(--m-orange)",
    heading: "Workshops & Shipping",
    subtitle: "Turning curiosity into working code and shared demos.",
    ctaLabel: "Explore Events",
    ctaHref: "/events",
    cards: [
      {
        id: "workshops",
        tag: "01",
        title: "Workshops",
        description: "Peer-led jams across code, AI, and design.",
        visual: "workshops",
        accent: "var(--m-yellow)",
        primaryCtaLabel: "View Events",
        primaryCtaHref: "/events",
      },
      {
        id: "reviews",
        tag: "02",
        title: "Code Reviews",
        description: "Senior builders mentoring on real PRs.",
        visual: "reviews",
        accent: "var(--m-teal-bright)",
        primaryCtaLabel: "View Projects",
        primaryCtaHref: "/projects",
      },
      {
        id: "sprints",
        tag: "03",
        title: "Hack Sprints",
        description: "Fast team prototyping from idea to demo.",
        visual: "sprints",
        accent: "var(--m-orange)",
        primaryCtaLabel: "View Events",
        primaryCtaHref: "/events",
      },
      {
        id: "opensource",
        tag: "04",
        title: "Open Repos",
        description: "Society tools shipped openly on GitHub.",
        visual: "opensource",
        accent: "var(--m-tangerine)",
        primaryCtaLabel: "Browse Repos",
        primaryCtaHref: "/projects",
      },
    ],
  },
  {
    id: "pillar-chapter",
    index: "04",
    navLabel: "GTBIT Est. 2024",
    shortLabel: "GTBIT 2024",
    badge: "Chapter",
    accent: "var(--color-gr-accent)",
    heading: "GTBIT Est. 2024",
    subtitle: "Founded at GTBIT in 2024 — zero gatekeeping, real ownership.",
    ctaLabel: "Join Geek Room",
    ctaHref: "/join",
    cards: [
      {
        id: "campus",
        tag: "01",
        title: "GTBIT, New Delhi",
        description: "Student technology collective on campus.",
        visual: "campus",
        accent: "var(--m-teal-bright)",
        primaryCtaLabel: "Read Archive",
        primaryCtaHref: "/archive",
      },
      {
        id: "founded",
        tag: "02",
        title: "Founded 2024",
        description: "Built by students, for curious builders.",
        visual: "founded",
        accent: "var(--m-yellow)",
        primaryCtaLabel: "Read Story",
        primaryCtaHref: "/archive",
      },
      {
        id: "domains",
        tag: "03",
        title: "9 Domains",
        description: "Four tech tracks and five creative wings.",
        visual: "domains",
        accent: "var(--m-tangerine)",
        primaryCtaLabel: "Meet Teams",
        primaryCtaHref: "/teams",
      },
      {
        id: "governance",
        tag: "04",
        title: "Student-Led",
        description: "Pick a domain, collaborate, and lead.",
        visual: "governance",
        accent: "var(--m-orange)",
        primaryCtaLabel: "Get Started",
        primaryCtaHref: "/join",
      },
    ],
  },
];

/** Copy for the Squad Forge section (components/sections/SquadForgeSection.tsx), which renders `domainShowcases`. */
export const squadForgeCopy: SquadForgeCopy = {
  kicker: "All 9 GTBIT Domains",
  heading: "See Geek Room at work.",
  subheading: "Four squads building across code, AI, design, and campus stage.",
  teamsCtaLabel: "Explore teams & leads",
  teamsCtaHref: "/teams",
  joinCtaLabel: "Join Track",
  joinCtaHref: "/join",
  moreCtaLabel: "Read more",
  moreCtaHref: "/teams",
};

export const domainShowcases: DomainShowcaseGroup[] = [
  {
    id: "web-dsa",
    title: "Web Dev & DSA",
    progressColor: "var(--m-yellow)",
    icon: "globe",
    summaryTitle: "From interactive interfaces to sharp algorithmic thinking.",
    highlightLine: "Shipping full-stack products alongside consistent problem-solving practice.",
    domains: [
      {
        name: "Web Development",
        shortTag: "TECH · 01",
        description:
          "Modern frontend architecture, REST/full-stack APIs, databases, and deploying production sites — including building and maintaining the Geek Room GTBIT web platform itself.",
        skills: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "APIs"],
        accent: "var(--m-yellow)",
      },
      {
        name: "DSA & Competitive Programming",
        shortTag: "TECH · 02",
        description:
          "Data structures, graph & DP patterns, contest strategy, and interview-grade problem solving honed through peer walkthroughs and coding challenges.",
        skills: ["C++", "Algorithms", "Data Structures", "Problem Solving", "Contests"],
        accent: "var(--m-orange)",
      },
    ],
    footerNote: "GTBIT Technical Track · Open to beginners and contest builders alike",
  },
  {
    id: "aiml-cyber",
    title: "AI / ML & Cybersecurity",
    progressColor: "var(--m-tangerine)",
    icon: "brain",
    summaryTitle: "Train intelligent models. Understand how systems break & defend.",
    highlightLine: "Exploring applied machine learning alongside offensive & defensive security fundamentals.",
    domains: [
      {
        name: "AI / Machine Learning",
        shortTag: "TECH · 03",
        description:
          "Supervised learning, neural networks, NLP, computer vision, and practical AI tooling — focusing on how models actually work under the hood.",
        skills: ["Python", "PyTorch", "NLP", "Computer Vision", "Data Pipelines"],
        accent: "var(--m-tangerine)",
      },
      {
        name: "Cybersecurity",
        shortTag: "TECH · 04",
        description:
          "CTF problem-solving, web security fundamentals, networking, and ethical defensive practices to build resilient applications.",
        skills: ["CTF", "Web Security", "Networking", "Linux", "Threat Modeling"],
        accent: "var(--m-red)",
      },
    ],
    footerNote: "GTBIT Technical Track · Research, experiments, and hands-on labs",
  },
  {
    id: "design-content",
    title: "Design, Content & Social",
    progressColor: "var(--color-gr-accent)",
    icon: "palette",
    summaryTitle: "Voice, visual craft, and narrative clarity for the entire society.",
    highlightLine: "Turning complex technical ideas into recognizable campus media and visual identity.",
    domains: [
      {
        name: "Design",
        shortTag: "NON-TECH · 05",
        description:
          "UI/UX exploration, event posters, digital branding, motion graphics, and design systems that define how Geek Room looks and feels.",
        skills: ["Figma", "UI/UX", "Brand Design", "Posters", "Motion"],
        accent: "var(--color-gr-accent)",
      },
      {
        name: "Content & Social Media",
        shortTag: "NON-TECH · 06 & 07",
        description:
          "Technical blogs, event copywriting, social storytelling, reels, and campus announcements that keep the entire student body connected.",
        skills: ["Technical Writing", "Editorial", "Instagram", "LinkedIn", "Campaigns"],
        accent: "var(--m-yellow)",
      },
    ],
    footerNote: "GTBIT Creative Wing · Bridging engineering with clear human storytelling",
  },
  {
    id: "evm-outreach",
    title: "Events (EVM) & Outreach",
    progressColor: "var(--m-orange)",
    icon: "calendar",
    summaryTitle: "Executing high-energy events and building relationships across campuses.",
    highlightLine: "Operational backbone powering workshops, speakers, collaborations, and stage flow.",
    domains: [
      {
        name: "Events Management (EVM)",
        shortTag: "NON-TECH · 08",
        description:
          "Stage flow, venue coordination, scheduling, speaker hospitality, and day-of execution that keep workshops and hackathons running smoothly.",
        skills: ["Operations", "Stage Flow", "Coordination", "Scheduling", "Logistics"],
        accent: "var(--m-orange)",
      },
      {
        name: "Outreach",
        shortTag: "NON-TECH · 09",
        description:
          "Student community collaborations, sponsor & partner conversations, inter-college invites, and growing Geek Room GTBIT's external network.",
        skills: ["Partnerships", "Communications", "Campus PR", "Community Growth"],
        accent: "var(--color-gr-accent)",
      },
    ],
    footerNote: "GTBIT Operations Wing · Where ideas become live campus experiences",
  },
];

export const goDeeperCards: GoDeeperCard[] = [
  {
    id: "teams",
    icon: "users",
    title: "Teams & Leadership",
    description:
      "Explore every technical and non-technical track. Team lead and president profiles & photographs will be featured here cleanly.",
    href: "/teams",
    linkLabel: "View Teams",
  },
  {
    id: "events",
    icon: "calendar",
    title: "Events & Archive",
    description:
      "Follow upcoming GTBIT workshops, coding sessions, and Geek Room's journey since founding in 2024.",
    href: "/events",
    linkLabel: "Explore Events",
  },
  {
    id: "join",
    icon: "spark",
    title: "Join Geek Room",
    description:
      "Curiosity is the only prerequisite. Pick a tech or non-tech domain and step into GTBIT's builder collective.",
    href: "/join",
    linkLabel: "Get Started",
  },
];

/** Copy for the closing Proof Forge section (components/sections/ProofForgeSection.tsx). */
export const proofForgeCopy: ProofForgeCopy = {
  kicker: "The Room Is Open",
  lead: "Show up curious.",
  accent: "Leave with proof.",
  curiousLabel: "curious",
  proofLabel: "proof",
  joinCtaLabel: "Join Geek Room",
  joinCtaHref: "/join",
  teamsCtaLabel: "Explore Teams",
  teamsCtaHref: "/teams",
};
