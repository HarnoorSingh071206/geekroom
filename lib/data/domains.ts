/**
 * Geek Room — Domains Data
 *
 * All technical and non-technical domains within Geek Room (GTBIT).
 * Descriptions reflect the society's actual stated domains — verified.
 * No stats or achievement numbers are included as they are PLACEHOLDER
 * pending confirmation from the society.
 *
 * CONTENT STATUS: Domain names and descriptions are confirmed.
 * See docs/CONTENT_STATUS.md for the full checklist.
 */

import type { Domain } from "@/lib/types";

export const techDomains: Domain[] = [
  {
    id: "web-dev",
    type: "tech",
    name: "Web Development",
    shortName: "Web Dev",
    icon: "Globe",
    tagline: "Craft the web, ship the future.",
    description:
      "Full-stack web — from pixel-perfect frontends to production-grade backends. Members work with modern frameworks, real deployments, and product-thinking mindsets.",
    skills: ["React", "Next.js", "Node.js", "TypeScript", "Databases", "DevOps"],
    color: "var(--color-gr-accent)",
  },
  {
    id: "ai-ml",
    type: "tech",
    name: "AI / Machine Learning",
    shortName: "AI/ML",
    icon: "Brain",
    tagline: "Teach machines. Change outcomes.",
    description:
      "Machine learning, deep learning, NLP, and data engineering. Build models that solve real problems and understand what's under the hood — not just APIs.",
    skills: ["Python", "PyTorch", "Data Science", "NLP", "Computer Vision", "MLOps"],
    color: "#60a5fa",
  },
  {
    id: "dsa",
    type: "tech",
    name: "DSA & Competitive Programming",
    shortName: "DSA / CP",
    icon: "Code2",
    tagline: "Think sharp. Code faster.",
    description:
      "Algorithms, data structures, and competitive programming. Prep for top hackathons and coding contests while sharpening problem-solving fundamentals that last a career.",
    skills: ["C++", "Algorithms", "Data Structures", "Codeforces", "LeetCode", "ICPC"],
    color: "#f87171",
  },
  {
    id: "cybersec",
    type: "tech",
    name: "Cybersecurity",
    shortName: "Cyber",
    icon: "Shield",
    tagline: "Break to understand. Defend to protect.",
    description:
      "Ethical hacking, CTFs, network security, and secure coding practices. Learn to think like an attacker so you can build systems that hold up under real pressure.",
    skills: ["Ethical Hacking", "CTF", "Network Security", "OSINT", "Reverse Engineering"],
    color: "#fbbf24",
  },
];

export const nonTechDomains: Domain[] = [
  {
    id: "design",
    type: "non-tech",
    name: "Design",
    shortName: "Design",
    icon: "Palette",
    tagline: "Make it beautiful. Make it clear.",
    description:
      "UI/UX, graphic design, and visual storytelling. Design is the bridge between great ideas and the people who need them — this team builds that bridge.",
    skills: ["Figma", "UI/UX", "Brand Identity", "Motion Graphics", "Illustration"],
    color: "#c084fc",
  },
  {
    id: "social-media",
    type: "non-tech",
    name: "Social Media",
    shortName: "Social",
    icon: "Share2",
    tagline: "Tell the story. Grow the room.",
    description:
      "Content strategy, community engagement, and digital presence. This team makes sure the world knows what Geek Room is building — and wants to be part of it.",
    skills: ["Content Strategy", "Instagram", "LinkedIn", "Analytics", "Copywriting"],
    color: "#34d399",
  },
  {
    id: "evm",
    type: "non-tech",
    name: "Events Management",
    shortName: "Events",
    icon: "Calendar",
    tagline: "Build the moments that define the community.",
    description:
      "End-to-end event planning, execution, and logistics. From small workshops to large hackathons — the team that makes sure everything runs smooth and everyone shows up.",
    skills: ["Event Planning", "Logistics", "Coordination", "Outreach", "Partnerships"],
    color: "#fb923c",
  },
  {
    id: "content",
    type: "non-tech",
    name: "Content",
    shortName: "Content",
    icon: "FileText",
    tagline: "Write what others can't stop reading.",
    description:
      "Technical writing, blogs, newsletters, and documentation. Great content makes the community smarter — and makes the society visible to everyone worth reaching.",
    skills: ["Technical Writing", "Blogging", "Newsletters", "Documentation", "SEO"],
    color: "#38bdf8",
  },
  {
    id: "outreach",
    type: "non-tech",
    name: "Outreach",
    shortName: "Outreach",
    icon: "Users",
    tagline: "Open the doors wider.",
    description:
      "College partnerships, speaker relations, sponsorship, and external connections. This team builds the relationships that make Geek Room bigger than one campus.",
    skills: ["Partnerships", "Networking", "Sponsorship", "PR", "College Relations"],
    color: "#a78bfa",
  },
];

export const allDomains: Domain[] = [...techDomains, ...nonTechDomains];
