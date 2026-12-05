/**
 * Geek Room — Mistral-style Architectural UI Primitives
 *
 * Implements the signature micro-interactions and stepped pixel iconography
 * observed on https://mistral.ai/:
 * - PixelIcon: 30x30 stepped pixel-grid SVG icons matching Mistral's crisp geometric craft
 * - MistralSlideButton: signature sliding dual-arrow button on hover
 */

import Link from "next/link";
import type { PixelIconName } from "@/lib/types";

export function PixelIcon({
  name,
  className = "size-5",
  style,
}: {
  name: PixelIconName;
  className?: string;
  style?: React.CSSProperties;
}) {
  switch (name) {
    case "arrowRight":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="4" y="10.5" width="12" height="3" />
          <rect x="13" y="4.5" width="3" height="3" />
          <rect x="16" y="7.5" width="3" height="3" />
          <rect x="19" y="10.5" width="3" height="3" />
          <rect x="16" y="13.5" width="3" height="3" />
          <rect x="13" y="16.5" width="3" height="3" />
        </svg>
      );
    case "chevronDown":
      return (
        <svg viewBox="0 0 30 30" fill="currentColor" className={className} style={style} aria-hidden="true">
          <path d="M5 13V9H9V13H5Z" />
          <path d="M9 17V13H13V17H9Z" />
          <path d="M13 21V17H17V21H13Z" />
          <path d="M17 17V13H21V17H17Z" />
          <path d="M21 13V9H25V13H21Z" />
        </svg>
      );
    case "check":
      return (
        <svg viewBox="0 0 30 30" fill="currentColor" className={className} style={style} aria-hidden="true">
          <path d="M5 13V17H1V13H5Z" />
          <path d="M9 17V21H5V17H9Z" />
          <path d="M13 21V25H9V21H13Z" />
          <path d="M17 17V21H13V17H17Z" />
          <path d="M21 13V17H17V13H21Z" />
          <path d="M25 9V13H21V9H25Z" />
          <path d="M29 5V9H25V5H29Z" />
        </svg>
      );
    case "globe":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="7" y="3" width="10" height="2" />
          <rect x="5" y="5" width="2" height="2" />
          <rect x="17" y="5" width="2" height="2" />
          <rect x="3" y="7" width="2" height="10" />
          <rect x="19" y="7" width="2" height="10" />
          <rect x="5" y="17" width="2" height="2" />
          <rect x="17" y="17" width="2" height="2" />
          <rect x="7" y="19" width="10" height="2" />
          <rect x="5" y="11" width="14" height="2" />
          <rect x="11" y="5" width="2" height="14" />
        </svg>
      );
    case "brain":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="6" y="4" width="4" height="3" />
          <rect x="14" y="4" width="4" height="3" />
          <rect x="4" y="7" width="3" height="6" />
          <rect x="17" y="7" width="3" height="6" />
          <rect x="10" y="7" width="4" height="10" />
          <rect x="6" y="13" width="4" height="3" />
          <rect x="14" y="13" width="4" height="3" />
          <rect x="8" y="17" width="8" height="3" />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="3" y="11" width="2" height="2" />
          <rect x="5" y="9" width="2" height="2" />
          <rect x="7" y="7" width="2" height="2" />
          <rect x="5" y="13" width="2" height="2" />
          <rect x="7" y="15" width="2" height="2" />
          <rect x="19" y="11" width="2" height="2" />
          <rect x="17" y="9" width="2" height="2" />
          <rect x="15" y="7" width="2" height="2" />
          <rect x="17" y="13" width="2" height="2" />
          <rect x="15" y="15" width="2" height="2" />
          <rect x="11" y="8" width="2" height="8" />
        </svg>
      );
    case "shield":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="5" y="3" width="14" height="3" />
          <rect x="4" y="6" width="3" height="7" />
          <rect x="17" y="6" width="3" height="7" />
          <rect x="6" y="13" width="3" height="3" />
          <rect x="15" y="13" width="3" height="3" />
          <rect x="8" y="16" width="3" height="3" />
          <rect x="13" y="16" width="3" height="3" />
          <rect x="10.5" y="19" width="3" height="2" />
          <rect x="10.5" y="9" width="3" height="5" />
        </svg>
      );
    case "palette":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="6" y="4" width="12" height="3" />
          <rect x="4" y="7" width="3" height="10" />
          <rect x="17" y="7" width="3" height="6" />
          <rect x="6" y="17" width="7" height="3" />
          <rect x="9" y="8" width="2" height="2" />
          <rect x="13" y="8" width="2" height="2" />
          <rect x="8" y="12" width="2" height="2" />
          <rect x="14" y="13" width="4" height="4" />
        </svg>
      );
    case "share":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="15" y="3" width="5" height="5" />
          <rect x="4" y="9.5" width="5" height="5" />
          <rect x="15" y="16" width="5" height="5" />
          <rect x="9" y="8" width="3" height="2" />
          <rect x="12" y="6" width="3" height="2" />
          <rect x="9" y="14" width="3" height="2" />
          <rect x="12" y="16" width="3" height="2" />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="6" y="3" width="3" height="3" />
          <rect x="15" y="3" width="3" height="3" />
          <rect x="4" y="6" width="16" height="3" />
          <rect x="4" y="9" width="2" height="11" />
          <rect x="18" y="9" width="2" height="11" />
          <rect x="4" y="18" width="16" height="2" />
          <rect x="8" y="12" width="3" height="3" />
          <rect x="13" y="12" width="3" height="3" />
        </svg>
      );
    case "feather":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="4" y="17" width="16" height="3" />
          <rect x="4" y="13" width="3" height="3" />
          <rect x="7" y="10" width="3" height="3" />
          <rect x="10" y="7" width="3" height="3" />
          <rect x="13" y="4" width="4" height="4" />
        </svg>
      );
    case "users":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="6" y="4" width="5" height="5" />
          <rect x="4" y="11" width="9" height="4" />
          <rect x="3" y="15" width="11" height="4" />
          <rect x="14" y="6" width="4" height="4" />
          <rect x="15" y="12" width="6" height="7" />
        </svg>
      );
    case "blocks":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" />
          <rect x="13" y="3" width="8" height="8" />
          <rect x="3" y="13" width="8" height="8" />
          <rect x="13" y="13" width="8" height="8" opacity="0.45" />
        </svg>
      );
    case "terminal":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="3" y="5" width="18" height="2" />
          <rect x="3" y="7" width="2" height="10" />
          <rect x="19" y="7" width="2" height="10" />
          <rect x="3" y="17" width="18" height="2" />
          <rect x="7" y="10" width="2" height="2" />
          <rect x="9" y="12" width="2" height="2" />
          <rect x="7" y="14" width="2" height="2" />
          <rect x="13" y="14" width="4" height="2" />
        </svg>
      );
    case "spark":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style} aria-hidden="true">
          <rect x="10.5" y="2" width="3" height="6" />
          <rect x="10.5" y="16" width="3" height="6" />
          <rect x="2" y="10.5" width="6" height="3" />
          <rect x="16" y="10.5" width="6" height="3" />
          <rect x="9" y="9" width="6" height="6" />
        </svg>
      );
  }
}

export interface MistralSlideButtonProps {
  href: string;
  label: string;
  variant?: "invert" | "ghost" | "outline";
  className?: string;
}

/**
 * Mistral.ai signature double-arrow slide button.
 * On hover: leading pixel arrow slides in from the left (-36px -> 0),
 * text shifts cleanly right (+24px), trailing arrow exits right (+36px).
 */
export function MistralSlideButton({
  href,
  label,
  variant = "invert",
  className = "",
}: MistralSlideButtonProps) {
  const variantClasses =
    variant === "invert"
      ? "bg-[var(--m-text-primary)] text-[var(--m-bg-primary)] hover:bg-[#e5e5df]"
      : variant === "outline"
      ? "border border-[var(--m-border-strong)] bg-transparent text-[var(--m-text-primary)] hover:bg-[var(--m-bg-tertiary)]"
      : "bg-white/[0.06] hover:bg-white/[0.12] text-[var(--m-text-primary)]";

  return (
    <Link
      href={href}
      className={`group/button relative inline-flex h-11 min-w-12 items-center justify-center overflow-hidden rounded-md px-4 py-2 transition-colors select-none cursor-pointer ${variantClasses} ${className}`}
    >
      <div className="relative flex w-full items-center justify-between gap-4">
        <span
          aria-hidden="true"
          className="absolute left-0 inline-flex items-center -translate-x-9 opacity-0 transition-all duration-300 group-hover/button:translate-x-0 group-hover/button:opacity-100 group-hover/button:delay-75"
        >
          <PixelIcon name="arrowRight" className="size-4" />
        </span>

        <span className="font-sans text-sm font-medium tracking-tight transition-transform duration-300 group-hover/button:translate-x-6 group-hover/button:delay-50">
          {label}
        </span>

        <span
          aria-hidden="true"
          className="inline-flex items-center transition-all duration-300 group-hover/button:translate-x-9 group-hover/button:opacity-0"
        >
          <PixelIcon name="arrowRight" className="size-4" />
        </span>
      </div>
    </Link>
  );
}
