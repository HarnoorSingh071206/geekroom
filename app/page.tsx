/**
 * Geek Room — Official Homepage (/)
 *
 * Exact architectural layout & animation rhythm mirroring https://mistral.ai/:
 * - 00 HeroSection             : Centered hero typography + HeroCanvas particle/web backdrop + Mistral architectural rail/square animations
 * - 01 DomainMarquee           : Seamless infinite bordered square tile carousel with drag + hover deceleration
 * - 02 StringsSection          : Interactive desktop physics node graph tethered with live SVG strings
 * - 03 StickyPillarsSection    : Razorpay-style sticky tab bar + scroll-linked stacking pillar & domain cards
 * - 04 DomainShowcaseAccordion : Razorpay Agentic Suite-style wireframe grid, dashed cross-lines, & staggered zig-zag cards covering all 9 GTBIT domains
 * - 05 LogoShowcaseSection     : Open 3D blinking <GR/> logo showcase right above the footer
 *
 * ChinkuRobot renders globally from app/layout.tsx.
 */

import type { Metadata } from "next";
import HeroSection from "@/components/sections/HeroSection";
import DomainMarquee from "@/components/sections/DomainMarquee";
import StringsSection from "@/components/sections/StringsSection";
import StickyPillarsSection from "@/components/sections/StickyPillarsSection";
import DomainShowcaseAccordion from "@/components/sections/DomainShowcaseAccordion";
import LogoShowcaseSection from "@/components/sections/LogoShowcaseSection";

export const metadata: Metadata = {
  title: "Geek Room — GTBIT Tech Society",
  description:
    "Geek Room is GTBIT's student-led technology society established in 2024. Explore Web Dev, AI/ML, DSA, Cybersecurity, Design, Social Media, Events, Content, and Outreach.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <DomainMarquee />
      <StringsSection />
      <StickyPillarsSection />
      <DomainShowcaseAccordion />
      <LogoShowcaseSection />
    </>
  );
}
