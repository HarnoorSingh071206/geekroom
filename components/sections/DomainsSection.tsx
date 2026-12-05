"use client";

/**
 * Geek Room — Domains Section (Mistral-inspired)
 *
 * Replicates the Mistral "models" grid aesthetic:
 * - Clean dark cards with subtle border glow on hover
 * - Accent-colored icon badge per domain
 * - Hover: card lifts, top gradient hairline appears
 * - Tab switcher: Tech / Non-Tech / All
 * - Scroll-reveal animated
 */

import { useState } from "react";
import ScrollReveal from "@/components/animations/ScrollReveal";
import { techDomains, nonTechDomains } from "@/lib/data/domains";
import type { Domain } from "@/lib/types";
import {
  Globe,
  Brain,
  Code2,
  Shield,
  Palette,
  Share2,
  Calendar,
  FileText,
  Users,
  ArrowUpRight,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ size?: number; style?: React.CSSProperties; className?: string }>> = {
  Globe, Brain, Code2, Shield, Palette, Share2, Calendar, FileText, Users,
};

function DomainCard({ domain, index }: { domain: Domain; index: number }) {
  const Icon = ICON_MAP[domain.icon] ?? Globe;

  return (
    <article
      className="group relative flex flex-col gap-5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 backdrop-blur-sm transition-all duration-300 hover:border-white/[0.18] hover:-translate-y-1 hover:bg-white/[0.055] cursor-default"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Top glow hairline on hover — Mistral signature */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px rounded-t-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{ background: `linear-gradient(90deg, transparent 0%, ${domain.color} 50%, transparent 100%)` }}
      />

      {/* Icon badge */}
      <div
        className="inline-flex size-11 items-center justify-center rounded-xl"
        style={{
          background: `${domain.color}15`,
          border: `1px solid ${domain.color}30`,
          boxShadow: `0 0 20px ${domain.color}10`,
        }}
      >
        <Icon size={18} style={{ color: domain.color }} />
      </div>

      {/* Domain type tag */}
      <span
        className="font-mono text-[10px] font-bold uppercase tracking-[0.12em]"
        style={{ color: domain.color, opacity: 0.8 }}
      >
        {domain.type === "tech" ? "Technical" : "Non-Technical"}
      </span>

      {/* Name + tagline */}
      <div className="-mt-2">
        <h3 className="font-bold text-[1.0625rem] text-white leading-snug">
          {domain.name}
        </h3>
        <p className="mt-1 text-sm text-white/40 leading-snug">{domain.tagline}</p>
      </div>

      {/* Description */}
      <p className="text-sm leading-relaxed text-white/55">{domain.description}</p>

      {/* Skills pills */}
      <div className="mt-auto flex flex-wrap gap-1.5">
        {domain.skills.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="rounded-full border border-white/[0.1] px-2.5 py-0.5 font-mono text-[10px] text-white/40"
          >
            {skill}
          </span>
        ))}
        {domain.skills.length > 4 && (
          <span className="font-mono text-[10px] text-white/30 px-1">
            +{domain.skills.length - 4} more
          </span>
        )}
      </div>
    </article>
  );
}

type Tab = "tech" | "non-tech" | "all";

export default function DomainsSection() {
  const [activeTab, setActiveTab] = useState<Tab>("all");

  const domains =
    activeTab === "all"
      ? [...techDomains, ...nonTechDomains]
      : activeTab === "tech"
      ? techDomains
      : nonTechDomains;

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "all", label: "All", count: techDomains.length + nonTechDomains.length },
    { id: "tech", label: "Technical", count: techDomains.length },
    { id: "non-tech", label: "Non-Technical", count: nonTechDomains.length },
  ];

  return (
    <section
      aria-label="Geek Room domains"
      className="relative z-10 py-28 md:py-36"
    >
      {/* Section ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-px w-full"
        style={{
          background: "linear-gradient(90deg, transparent, rgba(14,176,186,0.3), rgba(232,92,46,0.2), transparent)",
        }}
      />

      <div className="container-gr">
        {/* Header */}
        <ScrollReveal threshold={0.08}>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14">
            <div className="max-w-xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-gr-accent)] mb-4">
                Our Domains
              </p>
              <h2 className="text-[clamp(2rem,5vw,3.5rem)] font-black leading-[1.0] tracking-[-0.03em] text-white">
                Nine domains.{" "}
                <span
                  className="animate-gradient-text bg-gradient-to-r from-[var(--color-gr-accent)] via-[#f4a62a] to-[var(--color-gr-accent-2)] bg-clip-text text-transparent"
                >
                  One community.
                </span>
              </h2>
              <p className="mt-4 text-base text-white/50 leading-relaxed max-w-lg">
                Structured teams across tech and beyond — each with its own lead,
                culture, and direction. Find where your curiosity fits.
              </p>
            </div>

            {/* Tab switcher — Mistral-style pill group */}
            <div className="inline-flex shrink-0 rounded-full border border-white/[0.1] bg-white/[0.03] p-1 gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  aria-pressed={activeTab === tab.id}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-[var(--color-gr-accent)] text-black shadow-sm"
                      : "text-white/50 hover:text-white"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                      activeTab === tab.id
                        ? "bg-black/20 text-black"
                        : "bg-white/10 text-white/40"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Grid */}
        <ScrollReveal stagger={0.06} threshold={0.04}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {domains.map((domain, i) => (
              <DomainCard key={domain.id} domain={domain} index={i} />
            ))}
          </div>
        </ScrollReveal>

        {/* Bottom link */}
        <ScrollReveal delay={0.2} threshold={0.1}>
          <div className="mt-10 flex justify-center">
            <a
              href="/teams"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-white/40 transition-colors hover:text-[var(--color-gr-accent)]"
            >
              Meet the full team leads
              <ArrowUpRight size={14} />
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
