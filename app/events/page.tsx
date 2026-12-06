/**
 * Geek Room — Events Page (/events)
 *
 * Redesigned 2026-12-06 in the clean 3D style of /projects and /join:
 * - Sits on the homepage's `.gr-pcb` surface inside the
 *   `max-w-7xl border-x border-white/60` frame.
 * - Hero: pixel heading beside the three.js Event Tickets stack
 *   (components/features/EventTickets.tsx), one ticket per upcoming event.
 * - Upcoming event cards with a date block, past events (when any), and a
 *   "run an event" CTA.
 * - The Striker GR-7 football mascot (components/animations/ChinkuRobot.tsx)
 *   is back on this page at the user's request. It is mounted in
 *   app/layout.tsx (outside <main>, so the footer can't cover it) and gated to
 *   `mascotRoutes` in lib/data/config.ts; PixelSnake and PixelCore hide here.
 *
 * CONTENT STATUS: every event in lib/data/events.ts is PLACEHOLDER (bracketed
 * names, venues and dates). They render as-is so nothing looks verified.
 * Page copy: `eventsCopy` in the same file. See docs/CONTENT_STATUS.md.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MapPin, ExternalLink } from "lucide-react";
import EventTickets from "@/components/features/EventTickets";
import { MistralSlideButton } from "@/components/ui/MistralUI";
import { getUpcomingEvents, getPastEvents, eventsCopy as copy } from "@/lib/data/events";
import type { Event } from "@/lib/types";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming and past Geek Room events — workshops, hackathons, talks, and more.",
};

/** Date parts in India time so server and client render the same text. */
function fmt(iso: string, o: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(new Date(iso));
}

function EventCard({ event, past = false }: { event: Event; past?: boolean }) {
  return (
    <article
      className={`flex gap-4 border bg-[var(--m-bg-secondary)] p-4 sm:gap-6 sm:p-6 ${
        past ? "border-[var(--m-border)] opacity-75" : "border-[var(--m-border-strong)]"
      }`}
    >
      {/* Date block */}
      <div className="flex w-16 shrink-0 flex-col items-center border-r border-dashed border-[var(--m-border-strong)] pr-4 sm:w-20 sm:pr-6">
        <span className="font-mono text-xs text-[var(--m-teal-bright)]">{fmt(event.date, { month: "short" }).toUpperCase()}</span>
        <span className="font-pixel text-4xl leading-none text-white sm:text-5xl">{fmt(event.date, { day: "2-digit" })}</span>
        <span className="mt-1 font-mono text-[11px] text-[var(--m-text-muted)]">{fmt(event.date, { year: "numeric" })}</span>
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-pixel text-[11px] tracking-widest text-[var(--m-teal-bright)] uppercase">
          {event.category} · {copy.audienceLabels[event.audience]}
        </p>
        <h3 className="mt-1.5 font-pixel text-xl text-white">{event.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-[var(--m-text-muted)]">
          <MapPin size={12} aria-hidden="true" />
          {event.venue ?? copy.venuePending}
          <span aria-hidden="true">·</span>
          {fmt(event.date, { weekday: "short", hour: "numeric", minute: "2-digit" })}
        </p>
        {!past && <p className="mt-3 text-sm leading-relaxed text-[var(--m-text-muted)]">{event.description}</p>}
        {!past && (
          <div className="mt-4">
            {event.registrationUrl ? (
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 bg-white px-4 font-pixel text-xs text-black transition-colors hover:bg-[var(--m-teal-bright)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
              >
                {copy.registerLabel} <ExternalLink size={13} aria-hidden="true" />
              </a>
            ) : (
              <p className="inline-flex min-h-10 items-center border border-[var(--m-border)] px-3 font-mono text-xs text-[var(--m-text-muted)]">
                {copy.registrationPending}
              </p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function EventsPage() {
  const upcoming = getUpcomingEvents();
  const past = getPastEvents();

  return (
    <div className="relative flex-1 overflow-x-clip px-3 sm:px-6">
      <div className="gr-pcb mx-auto w-full max-w-7xl border-x border-white/60">
        {/* bottom padding leaves the mascot room to dribble below the last section */}
        <div className="mx-auto max-w-[1220px] px-5 pt-8 pb-28 sm:px-8 sm:pt-10 md:pb-40 lg:px-10">
          <Link
            href="/"
            className="inline-flex min-h-9 items-center gap-1 font-pixel text-xs tracking-wider text-[var(--m-text-muted)] uppercase transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> {copy.backLabel}
          </Link>

          {/* Hero */}
          <header className="grid grid-cols-1 items-center gap-2 lg:grid-cols-[1fr_1.1fr] lg:gap-6">
            <div className="pt-4 lg:pt-0">
              <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] uppercase sm:text-sm">{copy.kicker}</p>
              <h1 className="mt-2 font-pixel text-[2.5rem] leading-[1.05] text-white sm:text-6xl lg:text-[4.25rem]">
                {copy.heading}
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--m-text-muted)] sm:text-lg">{copy.intro}</p>
            </div>
            <EventTickets events={upcoming} copy={copy} />
          </header>

          {/* Upcoming */}
          <section aria-labelledby="upcoming-heading" className="mt-12 sm:mt-16">
            <h2 id="upcoming-heading" className="font-pixel text-2xl text-white sm:text-[1.75rem]">
              {copy.upcomingHeading}
            </h2>
            {upcoming.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {upcoming.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="mt-6 border border-dashed border-[var(--m-border-strong)] px-5 py-12 text-center">
                <p className="font-mono text-sm text-[var(--m-text-secondary)]">{copy.emptyTitle}</p>
                <p className="mt-2 text-sm text-[var(--m-text-muted)]">{copy.emptyBody}</p>
              </div>
            )}
          </section>

          {/* Past */}
          {past.length > 0 && (
            <section aria-labelledby="past-heading" className="mt-16">
              <h2 id="past-heading" className="font-pixel text-2xl text-white sm:text-[1.75rem]">
                {copy.pastHeading}
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {past.map((event) => (
                  <EventCard key={event.id} event={event} past />
                ))}
              </div>
            </section>
          )}

          {/* Run an event */}
          <section aria-labelledby="run-heading" className="mt-16 flex flex-col gap-5 border border-dashed border-[var(--m-border-strong)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 id="run-heading" className="font-pixel text-xl text-white sm:text-2xl">{copy.ctaHeading}</h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--m-text-muted)]">{copy.ctaBody}</p>
            </div>
            <MistralSlideButton href={copy.ctaHref} label={copy.ctaLabel} variant="invert" className="shrink-0" />
          </section>
        </div>
      </div>
    </div>
  );
}
