"use client";

/**
 * Geek Room — TeamMemberGrid (Client)
 *
 * Groups the chapter roster into 3 inline portrait sections matching
 * `images/Screenshot_20261125_155651.png`:
 * 1. President & Vice President (in a shared executive bracket)
 * 2. Leads (all 9 domain leads in one section)
 * 3. Co-Leads (all 9 domain co-leads in one section)
 *
 * Inside every section, cards align cleanly in inline 4-column rows and alternate
 * portrait container shapes: even column = oval (`rounded-full`), odd column =
 * softly rounded square (`rounded-[24%]`).
 *
 * Above the grid, `TeamOrbit` renders the same roster as a scroll-driven 3D
 * org chart; clicking a bust there opens the same intro dialog.
 */

import { useMemo, useState } from "react";
import Image from "next/image";
import { UserRound } from "lucide-react";
import { isPlaceholderText } from "@/lib/utils/team";
import TeamMemberDialog from "@/components/features/TeamMemberDialog";
import TeamOrbit from "@/components/features/TeamOrbit";
import type { TeamMember, TeamRoleCategory } from "@/lib/types";

type FilterValue = "all" | TeamRoleCategory;

const FILTER_OPTIONS: Array<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All Members" },
  { value: "executive", label: "President & VP" },
  { value: "lead", label: "Leads" },
  { value: "co-lead", label: "Co-Leads" },
];

function PortraitSilhouette() {
  return (
    <svg
      viewBox="0 0 180 210"
      fill="none"
      aria-hidden="true"
      className="h-[78%] w-auto text-[#121622]/32 transition-transform duration-500 ease-out group-hover/member:scale-105"
    >
      <circle cx="90" cy="70" r="34" fill="currentColor" />
      <path
        d="M28 210c0-36 27-62 62-62s62 26 62 62"
        fill="currentColor"
      />
    </svg>
  );
}

function MemberShapeCard({
  member,
  index,
  onSelect,
}: {
  member: TeamMember;
  index: number;
  onSelect: (m: TeamMember) => void;
}) {
  const hasName = !isPlaceholderText(member.name);
  const titleLine = hasName ? member.name : member.role;
  const subLine = hasName ? member.role : "Photo & intro coming soon";
  // Reference pattern: col 0 oval -> col 1 rounded-square -> col 2 oval -> col 3 rounded-square
  const isOval = index % 2 === 0;

  return (
    <button
      type="button"
      onClick={() => onSelect(member)}
      aria-haspopup="dialog"
      className="group/member flex flex-col items-center text-center focus-visible:outline-2 focus-visible:outline-[var(--m-teal-bright)] focus-visible:outline-offset-4 rounded-2xl cursor-pointer"
    >
      {/* Alternating Oval / Rounded-Square Portrait Frame */}
      <div
        className={`relative aspect-[5/6] w-full max-w-[270px] overflow-hidden transition-transform duration-300 ease-out group-hover/member:-translate-y-1.5 ${
          isOval ? "rounded-full" : "rounded-[24%]"
        }`}
        style={{ backgroundColor: member.backdropColor }}
      >
        {member.avatarUrl ? (
          <Image
            src={member.avatarUrl}
            alt={`${titleLine} portrait — click to read introduction`}
            fill
            sizes="(min-width: 1024px) 270px, (min-width: 640px) 42vw, 75vw"
            className="object-cover object-top transition-transform duration-500 ease-out group-hover/member:scale-[1.04]"
          />
        ) : (
          <div className="relative flex size-full flex-col items-center justify-end overflow-hidden">
            <PortraitSilhouette />
            <span className="pointer-events-none absolute top-5 inline-flex items-center gap-1 rounded-full bg-black/25 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-white/90 backdrop-blur-xs opacity-0 transition-opacity duration-300 group-hover/member:opacity-100">
              <UserRound className="size-3" />
              Read intro
            </span>
          </div>
        )}
      </div>

      {/* Centered Name & Role Directly Underneath */}
      <h3 className="mt-3 sm:mt-4 font-sans text-base sm:text-[1.125rem] font-semibold tracking-tight leading-snug text-white transition-colors group-hover/member:text-[var(--m-teal-bright)]">
        {titleLine}
      </h3>
      <p className="mt-0.5 font-sans text-xs sm:text-sm text-[var(--m-text-muted)]">
        {subLine}
      </p>
    </button>
  );
}

function RosterSection({
  indexLabel,
  title,
  items,
  isBracket = false,
  onSelect,
}: {
  indexLabel: string;
  title: string;
  items: TeamMember[];
  isBracket?: boolean;
  onSelect: (m: TeamMember) => void;
}) {
  if (items.length === 0) return null;

  return (
    <section
      aria-label={title}
      className={
        isBracket
          ? "mt-8 sm:mt-10 rounded-2xl border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)]/55 p-4 sm:p-8"
          : "mt-12 sm:mt-14 lg:mt-16"
      }
    >
      <div className="mb-6 sm:mb-8 flex items-baseline justify-between gap-3 border-b border-[var(--m-border)] pb-3">
        <div className="flex items-baseline gap-2.5 sm:gap-3 min-w-0">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-gr-accent-2)] shrink-0">
            {indexLabel}
          </span>
          <h2 className="font-pixel text-lg sm:text-2xl text-white">
            {title}
          </h2>
        </div>
        <span className="font-mono text-xs text-[var(--m-text-muted)] shrink-0 whitespace-nowrap">
          {items.length} {items.length === 1 ? "member" : "members"}
        </span>
      </div>

      <div
        className={
          isBracket
            ? "mx-auto grid max-w-[576px] grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-9 sm:gap-y-12"
            : "grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-7 sm:gap-y-12 lg:grid-cols-4"
        }
      >
        {items.map((member, idx) => (
          <MemberShapeCard
            key={member.id}
            member={member}
            index={idx}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
}

export default function TeamMemberGrid({
  members,
}: {
  members: TeamMember[];
}) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [selected, setSelected] = useState<TeamMember | null>(null);

  const executives = useMemo(
    () => members.filter((m) => m.category === "executive"),
    [members]
  );
  const leads = useMemo(
    () => members.filter((m) => m.category === "lead"),
    [members]
  );
  const coLeads = useMemo(
    () => members.filter((m) => m.category === "co-lead"),
    [members]
  );

  return (
    <>
      {/* 3D org chart (decorative for assistive tech; the grid below is the accessible list) */}
      <TeamOrbit members={members} onSelect={setSelected} />

      {/* Minimal Filter Tabs (All Members · President & VP · Leads · Co-Leads) */}
      <div
        role="tablist"
        aria-label="Filter team members by role"
        className="mt-8 flex flex-wrap items-center gap-2"
      >
        {FILTER_OPTIONS.map((opt) => {
          const isActive = filter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setFilter(opt.value)}
              className={`rounded-full px-4 py-1.5 font-mono text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? "bg-white text-black"
                  : "border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] text-[var(--m-text-secondary)] hover:border-white hover:text-white"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Grouped Sections */}
      <div>
        {(filter === "all" || filter === "executive") && (
          <RosterSection
            indexLabel="01"
            title="President & Vice President"
            items={executives}
            isBracket
            onSelect={setSelected}
          />
        )}

        {(filter === "all" || filter === "lead") && (
          <RosterSection
            indexLabel="02"
            title="Domain Leads"
            items={leads}
            onSelect={setSelected}
          />
        )}

        {(filter === "all" || filter === "co-lead") && (
          <RosterSection
            indexLabel="03"
            title="Co-Leads"
            items={coLeads}
            onSelect={setSelected}
          />
        )}
      </div>

      {/* Full Intro Dialog */}
      <TeamMemberDialog
        member={selected}
        open={selected !== null}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
