/**
 * Geek Room — Official Homepage (/)
 *
 * Exact architectural layout & animation rhythm mirroring https://mistral.ai/:
 * - 00 HeroSection             : Pixel Workshop hero — paintable dot-matrix wordmark + domain colour hotbar
 * - 02 SkillCitySection        : Scroll-built 3D pixel city — 11 skill towers + GR tower linked by sky-bridges; tap to see links
 * - 03 CardGalaxySection       : three.js Card Galaxy — 4 packs burst into 17 holographic 3D cards on scroll (CardPacksSection = no-WebGL fallback)
 * - 04 SquadForgeSection       : three.js Squad Forge — voxel sculpture re-forms per squad icon on scroll + typing squad terminal (DomainShowcaseAccordion kept on disk)
 * - 05 ProofForgeSection       : three.js Proof Forge — voxel "?" re-forms into a glowing "✓" on scroll (LogoShowcaseSection kept on disk)
 *
 * PixelCore (scroll-driven voxel companion) renders globally from app/layout.tsx.
 */

import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import SkillCitySection from "@/components/sections/SkillCitySection";
import CardGalaxySection from "@/components/sections/CardGalaxySection";
import SquadForgeSection from "@/components/sections/SquadForgeSection";
import ProofForgeSection from "@/components/sections/ProofForgeSection";

export const metadata: Metadata = {
  title: "Geek Room — GTBIT Tech Society",
  description:
    "Geek Room is GTBIT's student-led technology society established in 2024. Explore Web Dev, AI/ML, DSA, Cybersecurity, Design, Social Media, Events, Content, and Outreach.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <SkillCitySection />
      <CardGalaxySection />
      <SquadForgeSection />
      <ProofForgeSection />
    </>
  );
}
