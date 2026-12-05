"use client";

/**
 * Geek Room — TeamMemberDialog
 *
 * Accessible modal overlay displaying a President, Domain Lead, or Co-Lead's
 * portrait, role, domain, full introduction, current focus, and verified socials.
 */

import { useCallback, useEffect, useId, useRef } from "react";
import Image from "next/image";
import { GitBranch, Globe, UserRound, X } from "lucide-react";
import { isPlaceholderText, XLogo } from "@/lib/utils/team";
import type { TeamMember } from "@/lib/types";

export interface TeamMemberDialogProps {
  member: TeamMember | null;
  open: boolean;
  onClose: () => void;
}

export default function TeamMemberDialog({
  member,
  open,
  onClose,
}: TeamMemberDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = panelRef.current;
      if (!dialog) return;
      const focusables = dialog.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])"
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      previouslyFocused?.focus();
    };
  }, [open, onClose]);

  const requestClose = useCallback(() => {
    onClose();
  }, [onClose]);

  if (!open || !member) return null;

  const hasName = !isPlaceholderText(member.name);
  const displayName = hasName ? member.name : member.role;
  const hasIntro = !isPlaceholderText(member.intro);
  const hasFocus = !isPlaceholderText(member.focus);

  const socialLinks = [
    member.links.github
      ? { key: "github" as const, url: member.links.github, label: "GitHub" }
      : null,
    member.links.linkedin
      ? { key: "linkedin" as const, url: member.links.linkedin, label: "LinkedIn" }
      : null,
    member.links.twitter
      ? { key: "twitter" as const, url: member.links.twitter, label: "X (Twitter)" }
      : null,
  ].filter(Boolean) as Array<{
    key: "github" | "linkedin" | "twitter";
    url: string;
    label: string;
  }>;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        onClick={requestClose}
        aria-hidden="true"
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
      />

      {/* Modal Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] p-6 sm:p-8 shadow-2xl"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={requestClose}
          aria-label="Close member profile"
          className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-[var(--m-border-strong)] text-[var(--m-text-secondary)] transition-colors hover:border-white hover:text-white cursor-pointer"
        >
          <X className="size-4" />
        </button>

        {/* Portrait + Title Header */}
        <div className="flex items-center gap-5 pr-10">
          <div
            className="relative h-24 w-20 shrink-0 overflow-hidden rounded-full"
            style={{ backgroundColor: member.backdropColor }}
          >
            {member.avatarUrl ? (
              <Image
                src={member.avatarUrl}
                alt={`${displayName} portrait`}
                fill
                sizes="96px"
                className="object-cover object-top"
              />
            ) : (
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-end justify-center pb-2 text-[#11131b]/55"
              >
                <UserRound className="size-12 stroke-[1.5]" />
              </span>
            )}
          </div>

          <div className="min-w-0">
            <span className="inline-block font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--m-teal-bright)]">
              {member.domain}
            </span>
            <h2
              id={titleId}
              className="mt-1 font-sans text-xl sm:text-2xl font-bold leading-snug text-white"
            >
              {displayName}
            </h2>
            {hasName && (
              <p className="mt-0.5 text-sm text-[var(--m-text-muted)]">
                {member.role}
              </p>
            )}
          </div>
        </div>

        {/* Intro Section */}
        <div className="mt-6">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--m-text-muted)]">
            Introduction
          </h3>
          <p className="mt-2 text-base leading-relaxed text-[var(--m-text-secondary)]">
            {hasIntro
              ? member.intro
              : "Member name, portrait, and personal introduction are being updated — check back soon."}
          </p>
        </div>

        {/* Focus Section */}
        {hasFocus && (
          <div className="mt-5">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--m-text-muted)]">
              Focus Area
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--m-text-secondary)]">
              {member.focus}
            </p>
          </div>
        )}

        {/* Socials */}
        <div className="mt-6 border-t border-[var(--m-border)] pt-5">
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--m-text-muted)]">
            Connect
          </h3>
          {socialLinks.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2.5">
              {socialLinks.map((item) => (
                <a
                  key={item.key}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--m-border-strong)] px-3.5 py-1.5 text-xs font-medium text-[var(--m-text-secondary)] transition-colors hover:border-[var(--m-teal-bright)] hover:text-white"
                >
                  {item.key === "twitter" ? (
                    <XLogo className="size-3" />
                  ) : item.key === "github" ? (
                    <GitBranch className="size-3.5" />
                  ) : (
                    <Globe className="size-3.5" />
                  )}
                  {item.label}
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-[var(--m-text-muted)]">
              Links will appear here once added.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
