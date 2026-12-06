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
| `/teams` | Teams | Meet Geek Room's President, VP, Leads & Co-Leads | ✅ Pixel header + three.js Team Orbit (scroll-driven 3D org chart, click a bust → intro modal) above grouped brackets (`President & VP`, `Domain Leads`, `Co-Leads`) with alternating oval & rounded-square cards + intro modal |
| `/events` | Events | Communicate real activity | ✅ Redesigned 2026-12-06: framed page, three.js `EventTickets`, date-block event cards, Striker GR-7 mascot (events are still PLACEHOLDER; copy in `eventsCopy`) |
| `/projects` | Projects | Showcase real work | ✅ Redesigned 2026-12-06: framed `.gr-pcb` page, three.js `ProjectBench`, project cards + open slot + achievements empty state |
| `/archive` | Archive | Tell the society's history (scroll chapters) | ✅ three.js Commit Tunnel (`CommitTunnel`), framed `.gr-pcb` stage |
| `/join` | Join | Convert visitors to members | ✅ Redesigned 2026-12-06: framed page, three.js `JoinHero` (drag-to-spin logo), content in `lib/data/join.ts` (interest form still disabled) |

---

## 4. Page-to-Feature Matrix

| Page | Key Sections / Features | Data Source | Notes |
|---|---|---|---|
| Home | Pixel Workshop Hero → Skill City (three.js scroll-built pixel city of 11 skills, spoke bridges to a GR tower, legend chips) → Card Galaxy (three.js: 4 pillar packs burst into 17 holographic 3D cards; `CardPacksSection` is the no-WebGL fallback) → Squad Forge (three.js voxel sculpture re-forms per squad icon + typing squad terminal) → Proof Forge (three.js voxel "?" re-forms into a glowing "✓") | `lib/data/mistralHome.ts` (`stringNodes`, `skillCityCopy`, `razorpayPillars`, `cardPacksCopy`, `domainShowcases`, `squadForgeCopy`, `proofForgeCopy`), `lib/data/squadVoxels.ts`, `lib/data/pixelFont.ts`, `lib/data/domains.ts` | `StickyPillarsSection`, `DomainShowcaseAccordion`, `LogoShowcaseSection` kept on disk, not rendered (2026-12-05) |
| `Teams` | Pixel-font editorial header, `TeamOrbit` 3D org chart (rendered by `TeamMemberGrid`),  ("Meet Our Team: Bringing Passion and Expertise Together"), filter tabs (`All Members` / `President & VP` / `Leads` / `Co-Leads`), shared `President & Vice President` bracket, `Domain Leads` section, and `Co-Leads` section using inline alternating oval (`rounded-full`) and rounded-square (`rounded-[24%]`) portrait cards (`TeamMemberGrid`), interactive intro modal (`TeamMemberDialog`), bottom Join CTA & curved geometric ribbon | `lib/data/teams.ts` (`teamRoster`) | Structured placeholder slots for President + Vice President + 9 Domain Leads + 9 Domain Co-Leads with photos & intros ready to drop in |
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
| `HeroSection` | `components/sections/HeroSection.tsx` | Client | Pixel Workshop hero: `max-w-7xl` frame touching the header, pixel wordmark, tagline, pixel CTAs, domain colour hotbar (`LogoScene` and `HeroCanvas` not rendered) |
| `PixelWordmark` | `components/sections/PixelWordmark.tsx` | Client | 5×7 bitmap-font SVG dot-matrix; paint-on-hover/tap; recolour via `--px-on` |
| `HeroCanvas` | `components/sections/HeroCanvas.tsx` | Client | Canvas wrapper for the backdrop engine (`lib/animations/orbEngine.ts`) — preserved, currently not rendered anywhere |
| `LogoScene` | `components/sections/LogoScene.tsx` | Client | Three.js 3D Geek Room `<GR/>` logo (extruded glyphs, revolving laptop/trophy/can, 10s automatic + click eye-blink, footer/section/hero modes) |
| `LogoShowcaseSection` | `components/sections/LogoShowcaseSection.tsx` | Server | ⚠️ Not rendered since 2026-12-05 (replaced by `ProofForgeSection`). 3D `<GR/>` emblem stage above the footer |
| `DomainMarquee` | `components/sections/DomainMarquee.tsx` | Client | Infinite square bordered domain marquee — preserved, no longer rendered (removed from homepage 2026-12-05) |
| `DomainCartridges` | `components/sections/DomainCartridges.tsx` | Client | Pixel cartridge rack + retro domain screen — built and then removed from the homepage on request 2026-12-05; file preserved, not rendered |
| `StringsSection` | `components/sections/StringsSection.tsx` | Client | Desktop physics constellation of 11 draggable cards tethered by SVG hairline strings + dots |
| `StickyPillarsSection` | `components/sections/StickyPillarsSection.tsx` | Client | ⚠️ Not rendered since 2026-12-05 (replaced by `CardGalaxySection`). Razorpay-style scroll-stacking pillar deck |
| `PillarCardVisual` | `components/sections/PillarCardVisual.tsx` | Server | Flat blueprint icon/index visual header inside each stacking sub-card |
| `DomainShowcaseAccordion` | `components/sections/DomainShowcaseAccordion.tsx` | Client | ⚠️ Not rendered since 2026-12-05 (replaced by `SquadForgeSection`). Razorpay Agentic Suite-style staggered cards |
| `SuiteCardVisual` | `components/sections/SuiteCardVisual.tsx` | Server | Left blueprint visual column inside each staggered `DomainShowcaseAccordion` card |
| `GoDeeperSection` | `components/sections/GoDeeperSection.tsx` | Server | Removed from homepage (`LogoShowcaseSection` now sits above footer) |
| `ChinkuRobot` | `components/animations/ChinkuRobot.tsx` | Client | Mounted in `app/layout.tsx` outside `<main>` but shown only on `mascotRoutes` (`lib/data/config.ts`, currently `/events`, since 2026-12-06). Interactive Striker GR-7 robot companion dribbling across scroll with tricks & quotes; "Scroll Pitch" voxel turf trail in domain colours + end-of-page voxel goal it shoots into |
| `PixelCore` | `components/animations/PixelCore.tsx` | Client | Global scroll-driven three.js voxel companion: morphs `>_` → `</>` → `{}` → `GR` with page progress, spins on scroll velocity, bursts on click (data: `lib/data/pixelCore.ts`, `lib/data/pixelFont.ts`) |
| `PixelSnake` | `components/animations/PixelSnake.tsx` | Client | Global decorative three.js bottom strip: voxel snake slithers with scroll, eats one pixel per domain (`lib/data/domains.ts`) and grows in its colour, curls into `GR` at page end |
| `SkillCircuitSection` | `components/sections/SkillCircuitSection.tsx` | Client | ⚠️ Not rendered since 2026-12-05 (replaced by `SkillCitySection`). Was homepage section 02: sticky scroll-powered pixel circuit board (desktop) / vertical bus (mobile) of `stringNodes`, replaces `StringsSection` (kept on disk, not rendered) |
| `SkillCitySection` | `components/sections/SkillCitySection.tsx` | Client | Homepage section 02: sticky scroll-built three.js pixel city of `stringNodes` around a GR tower, sky-bridges + pulses, tap a building to see its links (copy: `skillCityCopy`) |
| `CardPacksSection` | `components/sections/CardPacksSection.tsx` | Client | Builder Card Packs (CSS 3D): pillars as pixel booster packs that open on scroll into holographic cards. Used only as `CardGalaxySection`'s no-WebGL fallback |
| `CardGalaxySection` | `components/sections/CardGalaxySection.tsx` | Client | Homepage section 03: three.js Card Galaxy of `razorpayPillars` — decks burst into 17 canvas-textured holographic cards per pillar on scroll; hover tilt, click to focus, filter tabs, collected HUD (copy: `cardPacksCopy`) |
| `SquadForgeSection` | `components/sections/SquadForgeSection.tsx` | Client | Homepage section 04: three.js voxel sculpture re-forms as each squad's pixel icon (`lib/data/squadVoxels.ts`) + typing squad terminal with domains, skills and CTAs (data: `domainShowcases`, `squadForgeCopy`) |
| `ProofForgeSection` | `components/sections/ProofForgeSection.tsx` | Client | Homepage section 05 (above footer): three.js voxel "?" swirls into a glowing "✓", cursor repel, curious → proof meter, Join/Teams CTAs (copy: `proofForgeCopy`) |
| `TeamOrbit` | `components/features/TeamOrbit.tsx` | Client | `/teams`: three.js scroll-driven 3D org chart (GR core, President/VP, lead ring, co-lead ring, domain links); hover highlights a domain pair, click opens `TeamMemberDialog` via `TeamMemberGrid` |
| `ScrollReveal` | `components/animations/ScrollReveal.tsx` | Client | anime.js enter-triggered reveal |
| `ScrubFX` | `components/scroll/ScrubFX.tsx` | Client | anime.js scroll-synced scrub wrapper |
| `AmbientPulse` | `components/animations/AmbientPulse.tsx` | Client | anime.js looping pulse |
| `TeamCard` | `components/features/TeamCard.tsx` | Client | Portrait team card; click/tap opens lead introduction dialog |
| `TeamLeadDialog` | `components/features/TeamLeadDialog.tsx` | Client | Focus-trapped modal with lead bio/focus/welcome note/social links |
| `ProjectBench` | `components/features/ProjectBench.tsx` | Client | `/projects`: three.js arc of project cards + dashed open-slot cards; click scrolls to the HTML card |
| `JoinHero` | `components/features/JoinHero.tsx` | Client | `/join`: big three.js hero, glossy extruded GR logo with glow + halo rings, drag to spin (replaced the deleted `JoinPath`) |
| `EventTickets` | `components/features/EventTickets.tsx` | Client | `/events`: three.js stack of event tickets (one per upcoming event + "more soon"), auto-shuffles, click to shuffle |
| `CommitTunnel` | `components/features/CommitTunnel.tsx` | Client | `/archive`: three.js glide down a `git log` branch, one card per milestone (`societyStory.milestones`), copy from `lib/data/archive.ts` |
| `ArchiveTimeline` | `components/features/ArchiveTimeline.tsx` | Client | ⚠️ Not rendered since 2026-12-06 (replaced by `CommitTunnel`); kept on disk |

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

All pages include `Navigation` (floating capsule header), `Footer`, `PixelSnake`, `PixelCore` and `ChinkuRobot` via root layout. On `mascotRoutes` (`/events`) the robot shows and the snake + PixelCore hide; everywhere else it is the reverse.

---

## 8. Animation Ownership

- **Motion for React:** `Navigation.tsx` (active route pill & mobile menu drawer), `StickyPillarsSection.tsx` (`useScroll`, `useTransform`, `layoutId` sticky tab bar & receding stacking cards), and `DomainShowcaseAccordion.tsx` (`whileInView` scale/rise staggered card entrances)
- **Three.js + anime.js:** `LogoScene.tsx` (3D glyphs, revolving props, blinking eyes, scroll exit) + `HeroCanvas.tsx` (scroll scrub; currently unused). `HeroSection.tsx` now uses CSS-only motion
- **Pure rAF + SVG + CSS Transitions:** `DomainMarquee.tsx` (scroll & drag inertia), `StringsSection.tsx` (2D spring/repulsion physics), `MistralUI.tsx` (`MistralSlideButton`).

All animated systems check `prefersReducedMotion()` and respect `@media (prefers-reduced-motion: reduce)`.

---

## 9. Known Gaps

- Social links in `lib/data/config.ts` are `#` placeholders — replace before launch
- Team lead / president names, paragraphs, and photographs are awaiting user delivery for `/teams`
- Events & Projects content are placeholder/empty pending confirmed GTBIT society data
- Interest form (`/join`) has no external endpoint configured yet
- `metadataBase` URL in `app/layout.tsx` is a placeholder
