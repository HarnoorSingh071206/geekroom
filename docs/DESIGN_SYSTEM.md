# Geek Room — Design System

> **Last updated:** 2026-10-25 | All tokens are defined in `app/globals.css` under `@theme`.
> This document describes the design language and must stay synchronized with the implementation.

---

## 1. Color Tokens

All colors are CSS custom properties. **Never use raw hex values in components.** Use the token names.

### Palette

> **Rebranded 2026-10-25** — palette matched to the official Geek Room logo (teal brackets, orange slash, white eyes, dark navy tile).

| Token | Value | Usage |
|---|---|---|
| `--color-gr-black` | `#14151f` | Page background (dark navy-black) |
| `--color-gr-surface` | `#1c1e29` | Card backgrounds, nav, footer |
| `--color-gr-surface-2` | `#242633` | Nested surfaces, code blocks |
| `--color-gr-border` | `#2e3140` | Default borders |
| `--color-gr-border-2` | `#464a5c` | Hover borders, stronger dividers |
| `--color-gr-muted` | `#565b6e` | Tertiary text, timestamps |
| `--color-gr-subtle` | `#767b8f` | Secondary text, descriptions |
| `--color-gr-offwhite` | `#e5e6ee` | Primary body text |
| `--color-gr-white` | `#fafafd` | Headings, emphasized text |

### Accent

| Token | Value | Usage |
|---|---|---|
| `--color-gr-accent` | `#2ec4b6` | Primary accent — teal (logo brackets) |
| `--color-gr-accent-dim` | `#1fa396` | Accent on hover / slightly deeper |
| `--color-gr-accent-glow` | `#2ec4b640` | Glow effects (25% opacity) |
| `--color-gr-accent-2` | `#f4511e` | Secondary accent — orange (logo slash); use sparingly for highlights |
| `--color-gr-accent-2-dim` | `#c73e12` | Deeper orange |
| `--color-gr-accent-2-glow` | `#f4511e40` | Orange glow (25% opacity) |

> **Visual rationale:** Teal carries structure and links (the brackets that frame everything); orange is the punctuation — used for single focal marks (the logo slash, terminal-style dots). White and dark navy do the heavy lifting. Together they match the society's actual logo.

### Semantic

| Token | Value | Usage |
|---|---|---|
| `--color-gr-error` | `#f87171` | Error states |
| `--color-gr-warning` | `#fbbf24` | Warnings |
| `--color-gr-success` | `#4ade80` | Success states |
| `--color-gr-info` | `#60a5fa` | Info / link color |

### Team Accent Colors

Each team has its own accent color used for team-specific UI. These are inline values in `lib/data/teams.ts`, not global tokens, because they are data-driven (different team, different color). They must contrast sufficiently against `--color-gr-surface`.

| Team | Color |
|---|---|
| Web Development | `var(--color-gr-accent)` — lime |
| AI/ML | `#60a5fa` — blue |
| Competitive Programming | `#f87171` — red |
| App Development | `#c084fc` — purple |
| Cybersecurity | `#fbbf24` — amber |
| Open Source | `#34d399` — teal |

---

## 2. Typography

### Font Families

| Token | Value | Usage |
|---|---|---|
| `--font-sans` | Geist → Inter → system-ui | Body text, UI |
| `--font-mono` | Geist Mono → Fira Code → monospace | Code, labels, badges, wordmark |

Geist and Geist Mono are loaded via `next/font/google` in `app/layout.tsx` with `display: swap`.

### Type Scale

| Class | Size | Usage |
|---|---|---|
| `.text-display` | `clamp(3rem, 8vw, 7rem)` | Hero headings only |
| `.text-headline` | `clamp(2rem, 5vw, 3.75rem)` | Page titles (h1 on inner pages) |
| `.text-title` | `clamp(1.5rem, 3vw, 2.25rem)` | Section headings |
| `text-lg` (Tailwind) | `1.125rem` | Lead text, section intros |
| `text-sm` (Tailwind) | `0.875rem` | Body, cards, descriptions |
| `text-xs` (Tailwind) | `0.75rem` | Labels, badges, metadata |

### Typography Conventions

- Display type: `font-bold`, `tracking-tight`, `leading-none` or `leading-[1.0]`
- Headline type: `font-bold`, `tracking-tight`, `leading-[1.1]`
- Eyebrow labels: `text-xs font-mono font-semibold uppercase tracking-widest text-[var(--color-gr-accent)]`
- Body text: `text-[var(--color-gr-subtle)]` or `text-[var(--color-gr-offwhite)]`
- Monospace used for: wordmark, badges, code, category labels, step numbers, status indicators
- **Serif-italic accent** (added 2026-10-25): key words inside headings may use `font-serif italic` (e.g. "Meet Your *Dream Team*" on /teams). Tailwind's default serif stack; no additional font dependency.
- **Portrait card pattern** (added 2026-10-25): 3:4 aspect photo slot with `rounded-xl` + border, name/tagline/social row below. Photo slots without a real image render a team-colored gradient + serif-italic monogram + "Photo coming soon" mono label (placeholder, labeled).

---

## 3. Spacing

### Container

| Class | Behavior |
|---|---|
| `.container-gr` | `max-width: 1280px`, centered, `padding-inline: clamp(1rem, 5vw, 2rem)` |

### Section Padding

| Class | Behavior |
|---|---|
| `.section-padding` | `padding-block: clamp(4rem, 10vw, 8rem)` |

### Component Spacing

Follow Tailwind spacing conventions (4px base unit). Common values:
- Card padding: `p-5` or `p-6`
- Section gap: `gap-4` to `gap-6`
- Nav height: `h-20` (80px); layout content offset `pt-20`; anchor `scroll-mt-28`

---

## 4. Layout Conventions

- **Grid**: CSS Grid via Tailwind. 1 column mobile → 2 column tablet → 3 column desktop for card grids.
- **Max width**: `1280px` enforced by `.container-gr`
- **Fixed nav**: `position: fixed; top: 0; height: 64px` — pages start at `pt-16` via layout
- **Section rhythm**: Sections separated by `border-t border-[var(--color-gr-border)]`

---

## 5. Border and Radius

| Token | Value | Usage |
|---|---|---|
| `--radius-sm` | `4px` | Badges, chips, code |
| `--radius-md` | `8px` | Buttons, inputs |
| `--radius-lg` | `12px` | Cards |
| `--radius-xl` | `20px` | Large cards, modals |
| `--radius-full` | `9999px` | Pills, circular elements |

Tailwind rounded classes are used in practice: `rounded` (4px), `rounded-lg` (8px), `rounded-xl` (12px), `rounded-full`.

---

## 6. Border Conventions

- **Default card border:** `border border-[var(--color-gr-border)]`
- **Hover state border:** `hover:border-[var(--color-gr-border-2)]`
- **Accent border (CTAs):** `border border-[var(--color-gr-accent)]`
- **Dashed border (empty states):** `border border-dashed border-[var(--color-gr-border)]`

---

## 7. Background Grid

The page background includes a CSS grid texture:
```css
background-image:
  linear-gradient(var(--color-gr-border) 1px, transparent 1px),
  linear-gradient(90deg, var(--color-gr-border) 1px, transparent 1px);
background-size: 48px 48px;
background-attachment: fixed;
```

This provides the "technical graph paper" visual motif. It is purely decorative. Under `prefers-reduced-motion: reduce`, `background-attachment` is changed to `scroll` (no motion impact, but consistent with reduced-motion intent).

---

## 8. Animation Principles

> **Engine note (2026-10-25):** anime.js v4 is now the animation engine for
> homepage hero and scroll-driven effects (Decision 009 in `docs/DECISIONS.md`).
> Motion for React remains in use for the Navigation component. Do not mix
> both engines on the *same* element — they both write to `transform`.

### Core principles
1. **Purpose first** — every animation must communicate something or guide the user.
2. **Entrance reveals** — sections fade in as they enter the viewport.
3. **Stagger** — related elements animate with a delay between children (0.05–0.15s).
4. **Ease** — `outExpo` (anime.js entrances) / `[0.16, 1, 0.3, 1]` (Motion entrances).
5. **Hover states** — immediate (≤150ms), subtle, never startling.
6. **Reduced motion** — check `prefers-reduced-motion` (`prefersReducedMotion()` helper for anime.js components, `useReducedMotion()` for Motion); skip animation to final state.
7. **Scroll-scrubbed ≠ time-based** — scroll-driven movement must use `onScroll({ sync })` (linear ease) so motion is fully controlled by the user's scroll position.

### anime.js conventions (homepage)

| Pattern | Implementation | Usage |
|---|---|---|
| Hero orb engine | `HeroCanvas` + `lib/animations/orbEngine.ts` (canvas 2D, rAF) | Faceted lime **crystal** (rotating gem, shimmering facets, vertex glints) + orbiting particle cloud + pointer parallax |
| Enter reveal | `ScrollReveal` (`components/animations/`) | Fade/rise/scale/slide-in per section, first time in view |
| Scroll scrub | `ScrubFX` + `onScroll({ sync: 0.8, enter: 'bottom start', leave: 'top end' })` | Ghost chapter numbers drift; hero exit |
| Split text | `splitText(h1, { chars: true, accessible: true })` | Per-character hero heading reveal |
| Ambient loop | `animate(..., { loop: true, ease: 'inOutSine' })` | CTA glow (`AmbientPulse`) |
| Scroll progress | `onScroll({ sync: true })` on `scaleX` / `top` | `ScrollProgressRail` top bar + rail cursor |

> **Canvas rule (2026-10-25):** generative/organic visuals (the hero orb) run on a dedicated canvas engine with their own rAF loop — anime.js drives DOM elements only. The canvas reads colors from CSS tokens via `getComputedStyle`; hardcoding colors inside canvas code is forbidden. Canvas loops must pause on `document.hidden` and when out of view, and render a single static frame under reduced motion.

### Shared easing values

| Token | Value | Usage |
|---|---|---|
| `--ease-smooth` | `cubic-bezier(0.16, 1, 0.3, 1)` | Motion entrances, reveals |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | Standard transitions |
| `--ease-bounce` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful hover states |
| anime.js names | `outExpo`, `outQuint`, `inOutSine`, `linear` | Homepage animations (`lib/animations/anime.ts` `EASE`) |

### Duration conventions

| Token | Value | Usage |
|---|---|---|
| `--duration-fast` | `150ms` | Hover, focus, color changes |
| `--duration-normal` | `300ms` | Menu open/close, small reveals |
| `--duration-slow` | `600ms` | Page sections, layout shifts |
| `--duration-enter` | `800ms` | Hero entrances |

### Standard entrance variant (Motion)
```typescript
// Defined in HeroSection.tsx — to be extracted to lib/animations/variants.ts in Milestone 1
const ENTER = {
  container: {
    hidden: {},
    visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
  },
  item: {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
    },
  },
};
```

---

## 9. Reduced Motion

Every animated component must check the user's preference:
- anime.js components: `prefersReducedMotion()` from `lib/animations/anime.ts`
- Motion components: `useReducedMotion()` from Motion for React
- Skip entrance delays, stagger, loops, and scrubbing entirely
- Keep layout and content — only remove motion

Decorative elements (glow, dot grid) render static when reduced motion is preferred.

---

## 10. Responsive Breakpoints

Using Tailwind defaults:

| Prefix | Min-width | Target |
|---|---|---|
| (none) | 0px | Mobile — 375px baseline |
| `sm:` | 640px | Large mobile / small tablet |
| `md:` | 768px | Tablet |
| `lg:` | 1024px | Desktop |
| `xl:` | 1280px | Large desktop |

Test at: 375px, 428px, 768px, 1024px, 1440px.

---

## 11. Interaction States

| State | Style |
|---|---|
| Default | Defined per-component |
| Hover | Color or border change, ≤150ms transition |
| Focus-visible | 2px solid `--color-gr-accent` outline, 2px offset |
| Active / pressed | Slight opacity reduction (`opacity-90`) |
| Disabled | `opacity-50`, `cursor-not-allowed`, `aria-disabled` |
| Loading | Skeleton or spinner (not yet implemented) |

---

## 12. Visual Rules to Avoid

- ❌ Random floating gradient blobs
- ❌ Excessive glassmorphism (frosted glass on everything)
- ❌ Neon glow on text
- ❌ Bubbles as background decoration
- ❌ Identical card grids in every section without variation
- ❌ Constant background animation at idle
- ❌ Scroll hijacking
- ❌ Animations on every DOM element
- ❌ Raw hex values in component files
- ❌ Inconsistent spacing between sections
- ❌ Light text on light background or dark text on dark background


---

## 13. Floating Capsule Navbar Pattern (Added 2026-11-24)

- **Shape & Container:** Floating capsule / pill (`rounded-full`, `max-w-6xl`, centered at `fixed top-3 sm:top-5 md:top-6 inset-x-0`).
- **Glassmorphism:** Frosted translucent glass (`backdrop-blur-xl md:backdrop-blur-2xl`, `bg-[#0e1017]/65`, `border border-white/12`, inner specular highlight `shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]`).
- **Symmetrical 3-Zone Architecture:**
  - Left: Clean text routes (`Teams`, `Events`, `Projects`).
  - Center: Wordmark (`< GEEK ROOM / >`) with wide tracking and signature bracket motifs.
  - Right: Secondary links (`Archive`, `Discord`) + high-contrast solid white pill CTA button (`GET STARTED`).
- **CTA Button:** Solid white pill (`bg-white text-black font-bold uppercase tracking-wider text-xs rounded-full px-5 py-2 hover:bg-neutral-100`).
- **Mobile Responsive Drawer:** Collapses to `< GEEK ROOM / >` + compact white pill CTA + hamburger button; reveals frosted floating dropdown panel.

---

## 14. Mistral.ai Architectural Layout & Animation System (Added 2026-11-25)

All homepage sections below the floating navbar follow the live architectural system observed on `https://mistral.ai/` in dark mode:

### Architectural Surface & Hairline Tokens (`app/globals.css`)

| Token | Value | Usage |
|---|---|---|
| `--m-bg-primary` | `#0b0d14` | Rich midnight obsidian-navy primary canvas |
| `--m-bg-secondary` | `#121622` | Elevated indigo-slate band |
| `--m-bg-tertiary` | `#191f30` | Lifted card & control well |
| `--m-border` | `#262e45` | Continuous `1px` architectural rail & matrix borders |
| `--m-border-strong` | `#3b476b` | Hover borders & SVG string connectors |
| `--m-text-primary` | `#ffffff` | Architectural editorial headings & card titles |
| `--m-text-secondary` | `#e2e8f0` | Sub-labels & secondary copy |
| `--m-text-muted` | `#b4bdd1` | High-contrast readable body copy & mono tags |
| `--m-teal-bright` | `#33d6e0` | Split-complementary bright cyan matching `<GR/>` brackets |
| `--m-yellow` | `#ffb703` | Geometric amber-gold accent |
| `--m-tangerine` | `#fb8500` | Geometric sunset tangerine accent |
| `--m-orange` | `#f4511e` | Coral-orange complementary focal color |
| `--m-red` | `#e63946` | Warm crimson accent |
| `--m-dot-color` | `#e2e8f0` | `4px` square intersection corner markers |

### Architectural & Animation Patterns
- **Container Frame (`.mistral-shell`):** `max-width: 1440px`, centered, framed vertically by `border-x border-[var(--m-border)]`.
- **Corner Markers (`.tech-dot-tl`, `.tech-dot-tr`, `.tech-dot-bl`, `.tech-dot-br`):** Crisp `4×4px` square dots anchored on structural intersections.
- **Stepped Pixel Icons (`components/ui/MistralUI.tsx`):** Geometric stepped pixel grid SVGs for navigation arrows, chevrons, checkmarks, and all 9 domain icons.
- **Slide-Arrow Button (`MistralSlideButton`):** Leading pixel arrow slides in from the left (`-36px → 0`) while button label shifts `+24px` right and trailing arrow exits (`+36px`).
- **Animated Systems (all gated with `prefers-reduced-motion`):**
  - ~~Hero architectural rails, wireframe arc, corner blocks, magnetic claw~~ — replaced on 2026-12-05 by the Pixel Workshop hero (see §15).
  - Infinite contiguous square tile marquee with hover-pause damping and drag inertia (`DomainMarquee.tsx`).
  - Interactive 2D spring + box-repulsion physics string graph tethered to rail anchor dots (`StringsSection.tsx`).
  - `m-flow-grid` SVG stroke draw + offset-path glowing dots (`app/globals.css`).
  - Razorpay-style scroll-stacking card deck (`StickyPillarsSection.tsx` + `PillarCardVisual.tsx`) using Motion `useScroll`/`useTransform`, staggered `position: sticky` tops (`104px + i * 24px`), solid dark-slate card surfaces (`--m-bg-secondary`), and `.no-scrollbar` horizontal tracks.
  - Razorpay Agentic Suite-style wireframe grid + dashed line backdrop & alternating Right/Left solid dark-slate cards (`DomainShowcaseAccordion.tsx` + `SuiteCardVisual.tsx`).
  - Full-width `.sunset-stripe` closer bar anchoring into 3-column border-divided `Footer.tsx`.

---

## 15. Pixel Workshop Hero & Pixel Type (Added 2026-12-05)

### Pixel typeface
- **Font:** Pixelify Sans via `next/font/google` (`app/layout.tsx`, variable `--font-pixelify-sans`).
- **Token:** `--font-pixel` in `@theme` → Tailwind utility `font-pixel`.
- **Where:** header navigation (`Navigation.tsx`) and the whole hero (`HeroSection.tsx`). Body copy elsewhere stays `--font-sans` (Geist) for readability.
- Use `tracking-normal`/`tracking-wide` with the pixel face — negative tracking squashes the glyphs. Max weight is 700 (`font-bold`).

### Header & hero frame
- Header bar is square-cornered (`rounded-none`), `max-w-7xl`, border `border-white/60` (both scroll states).
- Header glass: transparent at the top of the page; once scrolled (>30px) it becomes frosted glass — `bg-white/[0.06] backdrop-blur-2xl backdrop-saturate-150`, soft drop shadow, 1px inset top highlight.
- Hero frame is `max-w-7xl` with `border-x border-white/60`, starts at the top of the viewport and shares the header's side padding (`px-3 sm:px-6`) so its rails meet the header edges. Top padding equals header height (`pt-16 sm:pt-[72px] md:pt-20`).

### Hero composition (`HeroSection.tsx` + `PixelWordmark.tsx`)
- **Dot-matrix wordmark:** "GEEK ROOM" built from a 5×7 bitmap font as SVG cells; one line ≥ `md`, stacked two lines below. Lit cells take `--px-on` (default `--m-text-primary`).
- **Painting:** hover (desktop) / tap (touch) paints cells with the selected colour, fading back after ~650ms. `touch-pan-y` keeps vertical page scroll working on phones.
- **Domain hotbar:** 9 slots from `lib/data/domains.ts` (`aria-pressed` buttons, `min-h-14`). Selecting one sets `--px-on` and the paint colour to that domain's `color`.
- **Accent:** hero accent is `--m-red` (status cursor, CTA shadows, default paint, top glow).
- **Pixel buttons (`.gr-press`):** square, hard `4px 4px 0` offset shadow that collapses on hover/active with `steps()` timing.

### Utility classes (`app/globals.css`)
| Class | Purpose |
|---|---|
| `.gr-pixel-grid` | 24px faint grid + red radial glow from the top |
| `.gr-px` / `.gr-px-on` | Dot-matrix cell (unlit / lit); `gr-px-in` stepped flicker-in |
| `.gr-blink` | Hard blinking block cursor |
| `.gr-press` | Chunky pixel button press effect |

All four are disabled under `prefers-reduced-motion`.

---

## 16. Mascot "Scroll Pitch" (Added 2026-12-05). ⚠️ Superseded the same day by §17: the mascot is no longer rendered

Extends the Pixel Workshop look into the global Striker GR-7 mascot (`components/animations/ChinkuRobot.tsx`, three.js).

- **Pixel turf trail:** while the mascot dribbles on scroll, the ball kicks up small voxel cubes (one pooled `InstancedMesh`, 220 instances, `MeshBasicMaterial` so the colours stay flat like pixels). Colours cycle through the 9 domain `color` tokens from `lib/data/domains.ts`, resolved at runtime with `getComputedStyle`. No hex values are added. Spawn rate scales with how far the mascot has to travel (faster scroll means a denser trail), capped at 55/s.
- **End-of-page goal:** at ≥ 98.5% scroll on pages whose scroll range is more than half a viewport, a voxel goal (white stacked-cube frame plus a `--m-teal-bright` line-lattice net) rises out of the ground at the right edge. The mascot moves to a fixed shooting spot, winds up, kicks the ball into the net (the net wobbles and voxel confetti bursts out), then celebrates. Below 94% the goal sinks and the ball comes back for a rematch. Clicks don't interrupt the shot.
- **Reduced motion:** no trail and no bursts. The goal appears and disappears instantly, and the ball is placed straight in the net.

---

## 17. Pixel Core: Global Scroll Companion (Added 2026-12-05)

Replaces the Striker GR-7 mascot site-wide (`components/animations/PixelCore.tsx`, rendered from `app/layout.tsx`).

- **Form:** a three.js voxel cluster built from the shared 5×7 pixel font (`lib/data/pixelFont.ts`), two cubes deep, floating bottom-right (76px canvas on mobile, 112px from `sm`). Cubes use per-voxel shading so they read as pixels.
- **Scroll morph:** page progress runs through `lib/data/pixelCore.ts` stages (`>_ boot` → `</> build` → `{} debug` → `GR geek room`). Each shape holds for the outer 25% of a segment, and in the middle 50% the voxels scatter, tumble and reassemble while the colour blends between the stage tokens.
- **Motion:** gentle sway and bob, scroll velocity spins it (it settles back facing front), and it tilts toward a mouse cursor (mouse only, never touch).
- **Interaction:** it's a real `<button>`. Click, Enter or Space makes it burst apart and rebuild over 1.2s. `focus-visible` ring uses `--m-teal-bright`.
- **Caption:** a `font-pixel` chip under the core shows `label NNN%`. It's updated through a ref (no React re-render per scroll) and is `aria-hidden`; the button's `aria-label` describes the widget.
- **Reduced motion:** no sway, spin, scatter or burst, and shapes swap instantly at the midpoint between stages. Without WebGL the widget hides itself.

---

## 18. Pixel Snake: Global Scroll Strip (Added 2026-12-05)

`components/animations/PixelSnake.tsx`, rendered from `app/layout.tsx` next to PixelCore (§17). It's a decorative, `aria-hidden`, `pointer-events: none` three.js strip fixed to the bottom of the viewport (64px on mobile, 90px from `sm`, `z-30`, under PixelCore's `z-40`).

- **Travel:** page progress moves a voxel snake head left → right along a slightly tilted orthographic ground plane, with a sine wiggle for the slither. The body follows the head's recorded trail, so scrolling up makes it turn around and retrace its path.
- **Domain food:** one pixel per domain from `lib/data/domains.ts`, in that domain's colour, sits along the path. Passing one "eats" it and adds 3 segments in that colour. Scrolling back restores the food and shortens the snake, so its length always mirrors progress. The body uses checker shading.
- **Finale:** at ≥ 98.5% on scrollable pages, the body peels off head-first and curls into upright `GR` pixel letters (`lib/data/pixelFont.ts`), and the head turns to face the visitor. Below 95% it uncurls.
- **Idle:** the tongue (`--m-red`) flicks when scrolling stops. Head is `--m-teal-bright`, base body is `--color-gr-accent`; all colours come through `resolveCssColor`.
- The right end of the strip stays clear (150px, or 104px on mobile) for PixelCore.
- **Reduced motion:** no wiggle, bob, tongue or hop; position, growth and the finale snap straight to their scroll-driven state.

---

## 19. Skill Circuit Section (Added 2026-12-05)

`components/sections/SkillCircuitSection.tsx` replaces the physics strings graph (`StringsSection.tsx`, kept on disk) as homepage section 02.

- **Concept:** a pixel circuit board. The 11 `stringNodes` (`lib/data/mistralHome.ts`) are IC chips (`.gr-ic`: dark package, pin ticks on the top and bottom edges, LED `.gr-led`, accent via `--chip-accent`) wired to a central `GR` core by chamfered 45° PCB traces in one SVG (viewBox 1200×640). Chip buttons are absolutely positioned in the same coordinate space.
- **Frame:** continues the hero rails (`max-w-7xl`, `border-x border-white/60`) on a `.gr-pcb` 24px grid background with a teal centre glow.
- **Scroll power (≥ lg):** the section is `220vh` with a sticky `100svh` stage. Power starts as the section scrolls into view (its top at 45% of the viewport) and finishes at 75% of the sticky travel. Traces draw outward from the core in order of trace length (`stroke-dashoffset` with `pathLength=1`), and each chip switches `data-lit` when its trace completes. The core reads `POWER nn/11` → `LINKED`. Lit traces show a flowing current dash (`.gr-trace-flow`).
- **Connect:** clicking two chips (`aria-pressed`) highlights their traces (thicker, faster current) and dims the rest. The readout (`aria-live="polite"`) shows `> link: A ⇄ B · build together`.
- **< lg:** a vertical bus. The core chip sits on top, chips alternate left and right with stubs into a centre line that fills (`scaleY`) as the list scrolls through the viewport.
- **Performance:** scroll updates are rAF-throttled DOM writes through refs, with no React re-render per frame.
- **Reduced motion:** the board renders fully powered, with no flowing current, LED pulse or transitions.
- The desktop stage keeps `pb-24` so the fixed PixelSnake strip doesn't cover the board.
- **Layout:** top and bottom rows use two levels: outer chips sit farther from the core, inner chips closer. Each route's `midY` is chosen so no traces cross. Chip text, icons and padding scale with the board width using container-query units (`@container` board, `clamp(…cqw…)`), so chips keep their proportions on short laptop screens. The `U01` labels only appear when the board is at least 1000px wide.
- **Gotcha:** `.gr-ic` must not set `position`. Unlayered CSS in `globals.css` overrides Tailwind's layered `absolute`/`relative` utilities. This caused the 2026-12-05 bug where every chip stacked down the board.

---

## 20. Skill City Section (Added 2026-12-05; supersedes §19 on the homepage)

`components/sections/SkillCitySection.tsx` is now homepage section 02. `SkillCircuitSection.tsx` (§19) is kept on disk but not rendered.

- **Concept:** a scroll-built 3D pixel city (three.js, orthographic, about 32° elevation). Each of the 11 `stringNodes` is a voxel skyscraper with accent-coloured window bands and roof cap, arranged in a ring on a dark grid plate around a central GR tower (`--m-teal-bright`) topped with a billboarded `GR` pixel sign (`--m-red`, `lib/data/pixelFont.ts`).
- **Scroll:** the section is `240vh` with a sticky `100svh` stage. Floors drop in and stack building by building (tower throughout). The camera orbits 75° across the section with a slight idle sway. A completed building lights its windows, then grows pixel sky-bridges to the tower and to its ring neighbour. White light pulses run along finished bridges. The HUD reads `CITY nn/11` → `ONLINE`.
- **Interaction:** click or tap a building (raycast) or its label (`gr-ic` button, `aria-pressed`) to focus it. Its windows brighten, other buildings and bridges dim, its pulses speed up, and the `aria-live` readout lists `GR core` plus its neighbours. Mouse hover previews the same focus.
- **Labels:** HTML buttons projected from 3D each frame. Below `sm` only the focused label is shown.
- **Fallbacks:** reduced motion shows the city fully built with no orbit, drop-ins or pulses. Without WebGL the canvas hides and a plain chip list is shown.

---

## 21. Three.js Section Family (Added 2026-12-05)

The homepage sections after the hero and the `/teams` org chart share one pattern. Follow it for any new 3D section:

| Section | File | Scroll length | Idea |
|---|---|---|---|
| Card Galaxy | `components/sections/CardGalaxySection.tsx` | 420vh | 4 face-down decks; each pillar's deck bursts into a fanned hand (desktop) or spinning carousel (< 1.1 aspect) of canvas-textured cards with an additive holographic shader; hover tilt, click to focus, Esc releases |
| Squad Forge | `components/sections/SquadForgeSection.tsx` | 400vh | Voxel sculpture (pixel icon rects in `lib/data/squadVoxels.ts`, 2 deep) blasts apart and re-forms per squad; terminal types the squad summary; skill chips pop in (`.gr-chip-in`) |
| Proof Forge | `components/sections/ProofForgeSection.tsx` | 200vh | Pixel-font "?" (2×2 sub-voxels, 3 deep) swirls into "✓"; burst on lock; cursor repels voxels; accent copy + CTAs light up via `data-on` |
| Team Orbit | `components/features/TeamOrbit.tsx` | 170vh | Voxel busts on two rings around a floating GR core; camera tilts top-down → isometric with scroll; hover dims other domains |
| Commit Tunnel | `components/features/CommitTunnel.tsx` | 90vh × (chapters + 2) | `/archive`: camera glides down one thin teal branch line; one clean card per chapter, faint wireframe frames, dashed line to an outlined HEAD card (see §22) |
| Project Bench | `components/features/ProjectBench.tsx` | none (in-flow, 300–460px stage) | `/projects`: project cards on a gentle arc + dashed open-slot cards, floor ring, sway + parallax, hover lift (see §23) |
| Join Hero | `components/features/JoinHero.tsx` | none (in-flow, 320–520px stage) | `/join`: large glossy extruded GR logo, glow + two halo rings, drag to spin (see §24) |
| Event Tickets | `components/features/EventTickets.tsx` | none (in-flow, 280–440px stage) | `/events`: stack of event tickets that shuffles front-to-back; click to shuffle (see §25) |

Rules shared by all of them:
- **Stage:** section of N×vh with a `sticky top-0 h-[100svh]` stage inside the `max-w-7xl border-x border-white/60` frame; progress = `-rect.top / (rect.height - innerHeight)`, eased per frame.
- **Colour:** every colour comes from a CSS token through `resolveCssColor` (`lib/utils/cssColor.ts`); canvas-drawn textures resolve tokens to strings the same way.
- **Labels:** only the hovered / focused object gets a floating HTML label. Persistent lists live in HTML (legend chips, jump tabs, sr-only mirrors) — never 10+ projected labels at once (the cause of the cluttered Skill City, fixed 2026-12-05).
- **Accessibility:** canvases are `aria-hidden`; the same content and links exist as real HTML (panel, terminal, legend, sr-only list, or the `/teams` grid).
- **Reduced motion:** final/static pose, no idle motion, bursts, typing or parallax.
- **No WebGL:** each section has a fallback (Card Galaxy → `CardPacksSection`; others hide the canvas and keep the HTML).

Skill City cleanup (2026-12-05): ring bridges between neighbouring towers removed (one spoke per skill), floating labels only for the focused tower, and a legend chip row under the city is the keyboard / screen-reader way to pick a skill (hovering a chip previews its tower).

## 22. Commit Tunnel — /archive (Added 2026-12-06)

The archive is a quiet 3D `git log`. A first version had voxel ring walls, dust, data packets, side branches, a HUD and a terminal list. The user called it cluttered the same day, so it was cut back to these rules:

- **Few elements:** one thin teal line on the floor (the `main` branch, dashed after the last chapter), small commit nodes, one card per chapter, faint `--m-border-strong` wireframe frames every half-spacing for depth, and fog (`--m-bg-primary`, 6 → 34) hiding the far end.
- **One accent:** every card and node uses `--m-teal-bright`; no per-chapter colours. HEAD is the same card with a dashed outline.
- **Cards:** canvas textures, thin border, mono `chapter 0N / 0M` label, period in the pixel font, title below, block centred vertically. Cards sit on the centre line; a card fades out (and a node hides) as the camera reaches it, so the glide never clips through geometry.
- **Motion:** only the scroll-driven glide (frame-rate independent easing), a slow 0.04 card float and small mouse parallax. No idle effects.
- **HTML:** the header at the intro stop, then a caption: step buttons (`01 … HEAD`, active one underlined in teal) and the active chapter's description in an `aria-live` region; HEAD shows the closing note + Join CTA. A 1px teal progress line runs along the stage's bottom edge. On phones the caption gets a translucent `--m-bg-primary` backing.
- **Still mode** (reduced motion or no WebGL): one-screen stage, no glide; the step buttons switch chapters instantly.

## 23. Project Bench — /projects (Added 2026-12-06)

Same restraint as §22. Real projects (`lib/data/projects.ts`) are solid teal-bordered canvas cards on an arc (radius 10, 0.36 rad apart), filled from the middle outward. The arc is topped up with dashed `--m-border-strong` **open slot** cards (at least one, three cards minimum). They invite a pitch and are never invented projects. Below the stage: HTML project cards (status, description, stack chips, links or "Links coming soon"), a dashed open-slot card with the pitch CTA, and a dashed Achievements empty state. The camera distance is computed from the stage aspect so the middle card always fits. Reduced motion: no float, sway or parallax.

## 24. Join Hero — /join (Added 2026-12-06, replaced the same day)

The first /join scene (JoinPath: a wireframe doorway with portal streaks, pulses and a shard burst) was built after the user asked for a "crazy animation". They then said they didn't like the page and picked a calmer "big 3D hero". JoinPath.tsx was deleted.

`components/features/JoinHero.tsx` sits beside the hero heading and two CTAs:
- **One object:** the official logo extruded from `lib/data/logoVectors.ts` (teal G/R, orange slash, white eyes) in `MeshStandardMaterial`, lit by a key light and three's built-in `RoomEnvironment` (low `envMapIntensity` so token colours stay true; no tone mapping).
- **Decor:** a soft additive teal glow sprite and two hairline halo rings (teal, orange) on different tilts.
- **Interaction:** drag or swipe to spin it, with capped inertia; afterwards it springs back to face the viewer (nearest full turn) and sways gently. Eyes blink every 3–6s. `touch-action: pan-y` keeps vertical scrolling on phones.
- **Reduced motion:** no sway, float, ring spin or blink; dragging still works.

Below the hero: "How to join" as a numbered row (teal outlined squares, gradient connector on desktop), "Who can join?" cards, then community links + interest-form status side by side.

## 25. Event Tickets + Striker GR-7 — /events (Added 2026-12-06)

`components/features/EventTickets.tsx`: one canvas-textured ticket per upcoming event (date stub in India time, perforation with notches, category · audience, title, venue) plus a dashed "more soon" ticket at the back, stacked in depth. Every 3.2s the front ticket lifts in an arc and slides to the back. Clicking the stack shuffles straight away. Tickets are opaque (`alphaTest` cuts only the notches), so back tickets never show through. Text comes straight from `lib/data/events.ts`, so placeholders stay visibly bracketed. Reduced motion: no auto-shuffle, sway or parallax (a click still shuffles, instantly).

The page also brings back the **Striker GR-7 football mascot** (§16, `ChinkuRobot.tsx`) at the user's request:
- It is mounted once in `app/layout.tsx`, **outside `<main>`**, and renders only on routes listed in `mascotRoutes` (`lib/data/config.ts`, currently `["/events"]`). Inside `<main>` (a `z-10` stacking context) it was painted under the footer at the end of the page.
- On those routes `PixelSnake` and `PixelCore` return `null`, so nothing overlaps the dribble strip or the end-of-page goal in the bottom-right corner.
