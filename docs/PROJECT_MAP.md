# Geek Room — Project Map

> **Last updated:** 2026-11-25 | **Milestone:** 1 — Visual Foundation (Mistral.ai Architecture Active)

This is the authoritative map of the Geek Room application. It describes routes, components, data sources, feature status, and architectural relationships. Keep it current after every meaningful implementation change.

---

## 1. Website Purpose

The Geek Room website has three primary responsibilities:

1. **Attract** — make a first-time visitor genuinely curious about the society.
2. **Guide** — help students discover the domain or team that fits their interests (4 Tech + 5 Non-Tech).
3. **Convert** — give interested visitors a clear path to join and participate at GTBIT.

The website itself is a demonstration of Geek Room's technical and creative capabilities.

---

## 2. Target Audience

| Audience | What They Need |
|---|---|
| Curious first-year student | Quick sense of what Geek Room is and whether it's for them |
| Student with specific interest | Find the matching domain and understand what it offers |
| Student ready to join | Clear joining instructions and working community links |
| Returning member | Find events, projects, and updates |
| Faculty / collaborators | Verified college attribution (GTBIT, Est. 2024) and authentic showcase |

---

## 3. Page-by-Page Responsibility

| Route | Page | Primary Responsibility | Status |
|---|---|---|---|
| `/` | Homepage | Introduce GTBIT chapter & showcase all 9 domains in Mistral.ai architecture | ✅ Redesigned (Mistral.ai layout + 3D Hero + ChinkuRobot) |
| `/teams` | Teams | Meet Geek Room's President, VP, Leads & Co-Leads | ✅ Grouped brackets (`President & VP`, `Domain Leads`, `Co-Leads`) with inline alternating oval & rounded-square cards + intro modal |
| `/events` | Events | Communicate real activity | 🔧 Stub (Milestone 2) |
| `/projects` | Projects | Showcase real work | 🔧 Stub (Milestone 2) |
| `/archive` | Archive | Tell the society's history (scroll chapters) | ✅ Scroll-choreographed timeline |
| `/join` | Join | Convert visitors to members | 🔧 Stub (Milestone 2) |

---

## 4. Page-to-Feature Matrix

| Page | Key Sections / Features | Data Source | Notes |
|---|---|---|---|
| Home | Hero (centered headline/CTA with red enlarged `GTBIT`, corner geometric animations, backdrop canvas), Monochrome-to-hover-color Square Domain Marquee, Physics Strings Graph, Razorpay-style Scroll-Stacking Pillars (`StickyPillarsSection` + `PillarCardVisual` covering all 9 domains, workshops, and GTBIT Est. 2024), Agentic-Suite-style Staggered Domain Showcase (`DomainShowcaseAccordion` + `SuiteCardVisual`), 3D `<GR/>` Showcase (`LogoShowcaseSection`) | `lib/data/mistralHome.ts`, `lib/data/domains.ts`, `lib/data/society.ts` | Combines Mistral architectural sections with Razorpay scroll-stacking and Agentic Suite staggered grid layouts while keeping `LogoShowcaseSection` above `Footer`, `HeroCanvas`, `Navigation`, and `ChinkuRobot` |
| `Teams` | Split editorial header ("Meet Our Team: Bringing Passion and Expertise Together"), filter tabs (`All Members` / `President & VP` / `Leads` / `Co-Leads`), shared `President & Vice President` bracket, `Domain Leads` section, and `Co-Leads` section using inline alternating oval (`rounded-full`) and rounded-square (`rounded-[24%]`) portrait cards (`TeamMemberGrid`), interactive intro modal (`TeamMemberDialog`), bottom Join CTA & curved geometric ribbon | `lib/data/teams.ts` (`teamRoster`) | Structured placeholder slots for President + Vice President + 9 Domain Leads + 9 Domain Co-Leads with photos & intros ready to drop in |
| Events | Upcoming events, past events, timeline view | `lib/data/events.ts` | Milestone 2 |
| Projects | Project gallery, achievement listings | `lib/data/projects.ts` | Milestone 2 |
| Join | Social links, joining steps, interest form | `lib/data/config.ts` | Form integration is a pending external dependency |

### Distinctive Features

| Feature | Route / Location | Status |
|---|---|---|
| Find Your Geek (quiz) | `/` or `/teams` | Planned — Milestone 3 |
| Geek Room Challenge | Dedicated section | Planned — Milestone 3 |
| Made at Geek Room showcase | `/projects` or `/` | Planned — Milestone 3 |
| Easter egg / terminal | Global (hidden) | Deferred — post Milestone 4 |

---

## 5. Components & Homepage Modules

| Component | Location | Type | Responsibility |
|---|---|---|---|
| `Navigation` | `components/layout/Navigation.tsx` | Client | Floating frosted glass capsule nav, 3-zone layout, mobile drawer, Motion active indicator |
| `Footer` | `components/layout/Footer.tsx` | Server | Minimal open box-free footer with GTBIT New Delhi attribution, `Back to top` link, and `GEEKROOM GTBIT` typography endmark |
| `MistralUI` | `components/ui/MistralUI.tsx` | Server | Stepped `PixelIcon` set and `MistralSlideButton` dual-arrow slide hover control |
| `HeroSection` | `components/sections/HeroSection.tsx` | Client | Mistral architectural box, wireframe arc, corner sunset blocks, magnetic claw, centered headline + launch bar (`LogoScene` hidden) |
| `HeroCanvas` | `components/sections/HeroCanvas.tsx` | Client | Canvas wrapper for the backdrop engine (`lib/animations/orbEngine.ts`) — particles + interactive webs |
| `LogoScene` | `components/sections/LogoScene.tsx` | Client | Three.js 3D Geek Room `<GR/>` logo (extruded glyphs, revolving laptop/trophy/can, 10s automatic + click eye-blink, footer/section/hero modes) |
| `LogoShowcaseSection` | `components/sections/LogoShowcaseSection.tsx` | Server | `.mistral-shell border-x` architectural stage (`h-[380px]..h-[520px]` canvas container) bridging seamlessly from `DomainShowcaseAccordion` to `Footer` with minimal header, radial glow, enlarged 3D `<GR/>` emblem, and `Join`/`Teams` slide buttons |
| `DomainMarquee` | `components/sections/DomainMarquee.tsx` | Client | Infinite square bordered domain marquee with hover deceleration & pointer drag inertia |
| `StringsSection` | `components/sections/StringsSection.tsx` | Client | Desktop physics constellation of 11 draggable cards tethered by SVG hairline strings + dots |
| `StickyPillarsSection` | `components/sections/StickyPillarsSection.tsx` | Client | Scroll-linked stacking deck (`scale` / `y` / dim depth) with solid dark-slate cards covering Technical Domains, Non-Tech & Creative, Workshops & Shipping, and GTBIT Est. 2024 |
| `PillarCardVisual` | `components/sections/PillarCardVisual.tsx` | Server | Flat blueprint icon/index visual header inside each stacking sub-card |
| `DomainShowcaseAccordion` | `components/sections/DomainShowcaseAccordion.tsx` | Client | Razorpay Agentic Suite-style wireframe `CenterGrid` + `RightGrid` + dashed lines + alternating Right/Left solid dark-slate cards covering all 9 GTBIT domains |
| `SuiteCardVisual` | `components/sections/SuiteCardVisual.tsx` | Server | Left blueprint visual column inside each staggered `DomainShowcaseAccordion` card |
| `GoDeeperSection` | `components/sections/GoDeeperSection.tsx` | Server | Removed from homepage (`LogoShowcaseSection` now sits above footer) |
| `ChinkuRobot` | `components/animations/ChinkuRobot.tsx` | Client | Interactive Striker GR-7 robot companion dribbling across scroll with tricks & quotes |
| `ScrollReveal` | `components/animations/ScrollReveal.tsx` | Client | anime.js enter-triggered reveal |
| `ScrubFX` | `components/scroll/ScrubFX.tsx` | Client | anime.js scroll-synced scrub wrapper |
| `AmbientPulse` | `components/animations/AmbientPulse.tsx` | Client | anime.js looping pulse |
| `TeamCard` | `components/features/TeamCard.tsx` | Client | Portrait team card; click/tap opens lead introduction dialog |
| `TeamLeadDialog` | `components/features/TeamLeadDialog.tsx` | Client | Focus-trapped modal with lead bio/focus/welcome note/social links |
| `ArchiveTimeline` | `components/features/ArchiveTimeline.tsx` | Client | `/archive` scroll chapters & sticky counter |

---

## 6. Data Architecture

All content lives in `lib/data/`. Page components import from data files — they do not contain hardcoded content.

```
lib/
├── types/index.ts          # All TypeScript interfaces (Team, Event, Domain, Mistral homepage types, etc.)
├── data/
│   ├── mistralHome.ts      # Mistral-architecture homepage data (marquee, strings, pillars, 9-domain showcases, cards)
│   ├── domains.ts          # 9 verified domains data (Web Dev, AI/ML, DSA, Cybersec, Design, Social Media, EVM, Content, Outreach)
│   ├── teams.ts            # Team definitions + lead slots (awaiting user photos & paragraphs)
│   ├── events.ts           # Event definitions + helper functions
│   ├── projects.ts         # Project + achievement definitions
│   ├── society.ts          # Society story: history (Est. 2024 at GTBIT), goals, differentiators
│   ├── logoVectors.ts      # 3D Logo vector point arrays
│   └── config.ts           # Nav items, social links, site constants
├── animations/
│   ├── anime.ts            # anime.js helpers (prefersReducedMotion, EASE)
│   └── orbEngine.ts        # Particle/web canvas backdrop engine
└── utils/
    └── team.tsx            # Team/lead presentation helpers
```

---

## 7. Navigation and Internal Links

```
/          ──→  /teams
           ──→  /events
           ──→  /projects
           ──→  /archive
           ──→  /join
```

All pages include `Navigation` (floating capsule header), `Footer`, and `ChinkuRobot` via root layout.

---

## 8. Animation Ownership

- **Motion for React:** `Navigation.tsx` (active route pill & mobile menu drawer), `StickyPillarsSection.tsx` (`useScroll`, `useTransform`, `layoutId` sticky tab bar & receding stacking cards), and `DomainShowcaseAccordion.tsx` (`whileInView` scale/rise staggered card entrances)
- **Three.js + anime.js:** `LogoScene.tsx` (3D glyphs, revolving props, blinking eyes, scroll exit) + `HeroSection.tsx` (corner square stagger & idle un-rotate) + `HeroCanvas.tsx` (scroll scrub)
- **Pure rAF + SVG + CSS Transitions:** `DomainMarquee.tsx` (scroll & drag inertia), `StringsSection.tsx` (2D spring/repulsion physics), `MistralUI.tsx` (`MistralSlideButton`).

All animated systems check `prefersReducedMotion()` and respect `@media (prefers-reduced-motion: reduce)`.

---

## 9. Known Gaps

- Social links in `lib/data/config.ts` are `#` placeholders — replace before launch
- Team lead / president names, paragraphs, and photographs are awaiting user delivery for `/teams`
- Events & Projects content are placeholder/empty pending confirmed GTBIT society data
- Interest form (`/join`) has no external endpoint configured yet
- `metadataBase` URL in `app/layout.tsx` is a placeholder
