"use client";

/**
 * Geek Room — Navigation Bar
 *
 * Implements the floating frosted glass capsule navbar inspired by
 * modern digital interfaces (Screenshot_20261124_205056.png):
 * - Floating square-cornered bar: clear at the top, frosted glass (blur + saturate) once scrolled
 * - Symmetrical 3-zone layout: Left navigation, Center brand wordmark, Right links & CTA
 * - Solid high-contrast white pill CTA button ("GET STARTED")
 * - Mobile responsive drawer with accessible focus and keyboard management
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import { SITE_NAME } from "@/lib/data/config";

interface NavLinkItem {
  label: string;
  href: string;
  isExternal?: boolean;
}

const LEFT_NAV_LINKS: NavLinkItem[] = [
  { label: "Teams", href: "/teams" },
  { label: "Events", href: "/events" },
  { label: "Projects", href: "/projects" },
];

const RIGHT_NAV_LINKS: NavLinkItem[] = [
  { label: "Archive", href: "/archive" },
  { label: "Discord", href: "https://discord.gg/geekroom", isExternal: true },
];

const ALL_MOBILE_LINKS: NavLinkItem[] = [
  { label: "Home", href: "/" },
  { label: "Teams", href: "/teams" },
  { label: "Events", href: "/events" },
  { label: "Projects", href: "/projects" },
  { label: "Archive", href: "/archive" },
  { label: "Discord", href: "https://discord.gg/geekroom", isExternal: true },
];

export default function Navigation() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // Close mobile menu on route change
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }

  return (
    <>
      {/* Skip to content — accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-white focus:text-black focus:font-semibold focus:shadow-lg focus:outline-none"
      >
        Skip to content
      </a>

      {/* Floating Header Container */}
      <header className="fixed top-3 sm:top-5 md:top-6 inset-x-0 z-50 flex justify-center px-3 sm:px-6 pointer-events-none">
        {/* Floating Capsule Bar */}
        <nav
          aria-label="Main navigation"
          className={`font-pixel pointer-events-auto relative w-full max-w-7xl rounded-none transition-all duration-300 ${
            scrolled
              ? /* Glass on scroll: translucent tint + heavy blur + saturation boost */
                "bg-white/[0.06] backdrop-blur-2xl backdrop-saturate-150 border border-white/60 shadow-[0_12px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.25)]"
              : "bg-transparent border border-white/60"
          }`}
        >
          <div className="flex items-center justify-between h-13 md:h-14 px-4 sm:px-6 md:px-7">
            {/* Desktop Left Navigation Links */}
            <ul className="hidden md:flex items-center gap-6 lg:gap-8 flex-1 justify-start" role="list">
              {LEFT_NAV_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`relative text-xs lg:text-sm font-medium tracking-wide transition-colors duration-200 py-1 ${
                        isActive
                          ? "text-white font-semibold"
                          : "text-white/75 hover:text-white"
                      }`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.label}
                      {isActive && (
                        <motion.span
                          layoutId="nav-indicator"
                          className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-[var(--color-gr-accent)]"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Center Brand Logo / Wordmark */}
            <div className="flex items-center justify-center flex-none">
              <Link
                href="/"
                className="group flex items-center gap-1 font-bold tracking-[0.22em] text-sm md:text-base uppercase text-white hover:text-white/90 transition-all select-none"
                aria-label={`${SITE_NAME} — Home`}
              >
                <span className="font-pixel text-xs md:text-sm text-[var(--color-gr-accent)] font-semibold transition-transform duration-200 group-hover:-translate-x-0.5">
                  &lt;
                </span>
                <span className="font-pixel font-bold tracking-[0.22em] text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.2)]">
                  {SITE_NAME}
                </span>
                <span className="font-pixel text-xs md:text-sm text-[var(--color-gr-accent-2)] font-semibold">
                  /
                </span>
                <span className="font-pixel text-xs md:text-sm text-[var(--color-gr-accent)] font-semibold transition-transform duration-200 group-hover:translate-x-0.5">
                  &gt;
                </span>
              </Link>
            </div>

            {/* Desktop Right Links & CTA */}
            <div className="hidden md:flex items-center gap-5 lg:gap-7 flex-1 justify-end">
              <ul className="flex items-center gap-5 lg:gap-7" role="list">
                {RIGHT_NAV_LINKS.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.label}>
                      {item.isExternal ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs lg:text-sm font-medium tracking-wide text-white/75 hover:text-white transition-colors duration-200 py-1"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className={`relative text-xs lg:text-sm font-medium tracking-wide transition-colors duration-200 py-1 ${
                            isActive
                              ? "text-white font-semibold"
                              : "text-white/75 hover:text-white"
                          }`}
                          aria-current={isActive ? "page" : undefined}
                        >
                          {item.label}
                          {isActive && (
                            <motion.span
                              layoutId="nav-indicator"
                              className="absolute -bottom-0.5 left-0 right-0 h-0.5 rounded-full bg-[var(--color-gr-accent)]"
                              transition={{ type: "spring", stiffness: 400, damping: 30 }}
                            />
                          )}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>

              {/* High-contrast solid white pill CTA button matching screenshot */}
              <Link
                href="/join"
                className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2 text-xs md:text-[13px] font-bold uppercase tracking-wider text-black shadow-sm transition-all duration-200 hover:bg-neutral-100 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
              >
                GET STARTED
              </Link>
            </div>

            {/* Mobile Controls */}
            <div className="flex md:hidden items-center gap-2.5">
              <Link
                href="/join"
                className="inline-flex items-center justify-center rounded-full bg-white px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-black shadow-sm active:scale-95 transition-all"
              >
                GET STARTED
              </Link>

              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                {menuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown Panel */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                id="mobile-menu"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="md:hidden absolute top-[calc(100%+0.5rem)] inset-x-0 rounded-none bg-[#0c0d14]/95 backdrop-blur-2xl border border-white/15 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
              >
                <ul className="flex flex-col gap-1.5" role="list">
                  {ALL_MOBILE_LINKS.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.label}>
                        {item.isExternal ? (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setMenuOpen(false)}
                            className="flex min-h-[44px] items-center px-4 py-2.5 text-sm font-medium rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                            className={`flex min-h-[44px] items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                              isActive
                                ? "text-white font-semibold bg-white/[0.1] border border-white/10"
                                : "text-white/80 hover:text-white hover:bg-white/[0.06]"
                            }`}
                            aria-current={isActive ? "page" : undefined}
                          >
                            {item.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                  <li className="mt-2 pt-3 border-t border-white/10">
                    <Link
                      href="/join"
                      className="flex items-center justify-center w-full rounded-full bg-white py-2.5 text-xs font-bold uppercase tracking-wider text-black shadow-md hover:bg-neutral-100 transition-colors"
                    >
                      GET STARTED
                    </Link>
                  </li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>
      </header>
    </>
  );
}
