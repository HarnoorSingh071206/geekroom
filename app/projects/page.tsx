/**
 * Geek Room — Projects Page (/projects)
 *
 * Redesigned 2026-12-06 in the clean 3D style of /archive:
 * - Sits on the homepage's `.gr-pcb` surface inside the
 *   `max-w-7xl border-x border-white/60` frame (like /teams and /archive).
 * - Pixel-font header, then the three.js Project Bench
 *   (components/features/ProjectBench.tsx): real projects as cards on an
 *   arc, topped up with dashed "open slot" cards that invite a pitch.
 * - Below: the accessible HTML project cards (status, description, stack,
 *   links when they exist), an open-slot card with the pitch CTA, and an
 *   honest Achievements empty state.
 *
 * CONTENT STATUS: project and achievement entries are PLACEHOLDER-managed in
 * lib/data/projects.ts (no fabricated contributors, links or results). Page
 * copy: `projectsCopy` in the same file. See docs/CONTENT_STATUS.md.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, GitBranch, ExternalLink, Plus } from "lucide-react";
import ProjectBench from "@/components/features/ProjectBench";
import { MistralSlideButton } from "@/components/ui/MistralUI";
import { projects, achievements, projectsCopy as copy } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Projects built by Geek Room members — real work from a real community.",
};

const linkClass =
  "inline-flex min-h-9 items-center gap-1.5 font-mono text-xs text-[var(--m-text-muted)] transition-colors hover:text-[var(--m-teal-bright)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]";

export default function ProjectsPage() {
  return (
    <div className="relative flex-1 overflow-x-clip px-3 sm:px-6">
      <div className="gr-pcb mx-auto w-full max-w-7xl border-x border-white/60">
        {/* Header */}
        <div className="mx-auto max-w-[1220px] px-5 pt-10 sm:px-8 sm:pt-14 lg:px-10">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1 font-pixel text-xs tracking-wider text-[var(--m-text-muted)] uppercase transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> {copy.backLabel}
          </Link>
          <header className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <div>
              <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] uppercase sm:text-sm">{copy.kicker}</p>
              <h1 className="mt-2 font-pixel text-[2rem] leading-[1.1] text-white sm:text-5xl lg:text-[3.25rem]">
                {copy.heading}
              </h1>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[var(--m-text-muted)] sm:text-base">{copy.intro}</p>
          </header>
        </div>

        {/* 3D bench (decorative; the cards below carry the content) */}
        <ProjectBench projects={projects} copy={copy} />

        <div className="mx-auto max-w-[1220px] px-5 pb-16 sm:px-8 sm:pb-24 lg:px-10">
          {/* Projects */}
          <section aria-labelledby="projects-heading" className="pt-6">
            <h2 id="projects-heading" className="font-pixel text-2xl text-white sm:text-[1.75rem]">
              {copy.projectsHeading}
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
              {projects.map((project) => {
                const isActive = project.status === "active";
                return (
                  <article
                    key={project.id}
                    id={`project-${project.id}`}
                    className={`scroll-mt-28 border bg-[var(--m-bg-secondary)] p-5 sm:p-6 ${
                      isActive ? "border-[var(--m-teal-bright)]" : "border-[var(--m-border-strong)]"
                    }`}
                  >
                    <p
                      className={`font-pixel text-[11px] tracking-widest uppercase ${
                        isActive ? "text-[var(--m-teal-bright)]" : "text-[var(--m-text-muted)]"
                      }`}
                    >
                      ● {copy.statusLabels[project.status]}
                    </p>
                    <h3 className="mt-2 font-pixel text-xl text-white">{project.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--m-text-muted)]">{project.description}</p>
                    {project.techStack.length > 0 && (
                      <div className="mt-4">
                        <p className="sr-only">{copy.techLabel}</p>
                        <ul className="flex flex-wrap gap-1.5">
                          {project.techStack.map((tech) => (
                            <li
                              key={tech}
                              className="border border-[var(--m-border-strong)] px-2 py-0.5 font-mono text-xs text-[var(--m-text-secondary)]"
                            >
                              {tech}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--m-border)] pt-3">
                      {project.githubUrl && (
                        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          <GitBranch size={13} aria-hidden="true" /> {copy.githubLabel}
                        </a>
                      )}
                      {project.liveUrl && (
                        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                          <ExternalLink size={13} aria-hidden="true" /> {copy.liveLabel}
                        </a>
                      )}
                      {!project.githubUrl && !project.liveUrl && (
                        <p className="flex min-h-9 items-center font-mono text-xs text-[var(--m-text-muted)]">{copy.linksPending}</p>
                      )}
                    </div>
                  </article>
                );
              })}

              {/* Open slot: an invitation, not a project */}
              <article
                id="open-slot"
                className="flex scroll-mt-28 flex-col border border-dashed border-[var(--m-border-strong)] p-5 sm:p-6"
              >
                <p className="font-pixel text-[11px] tracking-widest text-[var(--m-text-muted)] uppercase">
                  {copy.openSlotLabel}
                </p>
                <h3 className="mt-2 flex items-center gap-2 font-pixel text-xl text-white">
                  <Plus size={18} aria-hidden="true" className="text-[var(--m-teal-bright)]" /> {copy.openSlotTitle}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--m-text-muted)]">{copy.openSlotBody}</p>
                <div className="mt-auto pt-5">
                  <MistralSlideButton href={copy.pitchHref} label={copy.pitchLabel} variant="invert" />
                </div>
              </article>
            </div>
          </section>

          {/* Achievements */}
          <section aria-labelledby="achievements-heading" className="mt-16 sm:mt-20">
            <h2 id="achievements-heading" className="font-pixel text-2xl text-white sm:text-[1.75rem]">
              {copy.achievementsHeading}
            </h2>
            {achievements.length > 0 ? (
              <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {achievements.map((a) => (
                  <li key={a.id} className="border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] p-5">
                    <h3 className="font-pixel text-lg text-white">{a.title}</h3>
                    {a.result && <p className="mt-1 text-sm text-[var(--m-teal-bright)]">{a.result}</p>}
                    <p className="mt-2 text-sm leading-relaxed text-[var(--m-text-muted)]">{a.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-6 border border-dashed border-[var(--m-border-strong)] px-5 py-12 text-center">
                <p className="font-mono text-sm text-[var(--m-text-secondary)]">{copy.achievementsEmptyTitle}</p>
                <p className="mt-2 text-sm text-[var(--m-text-muted)]">{copy.achievementsEmptyBody}</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
