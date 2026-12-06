"use client";

/**
 * Geek Room — Squad Forge ("See Geek Room at work.", three.js)
 *
 * Replaces the Razorpay-style zig-zag cards (DomainShowcaseAccordion, kept on
 * disk). Content: `domainShowcases` + `squadForgeCopy` (lib/data/mistralHome.ts).
 *
 * - Sticky 100svh stage inside a 400vh section; scroll walks through the four
 *   squads. A progress rail at the top shows where you are and jumps on click.
 * - Left: a three.js voxel sculpture forged from the squad's pixel icon
 *   (globe → brain → palette → calendar; shapes in lib/data/squadVoxels.ts),
 *   extruded two voxels deep and coloured with the squad's two domain accents.
 *   Between squads the voxels blast outward, spin and re-form as the next icon.
 *   Spare voxels orbit as a ring. The sculpture leans toward the mouse.
 * - Right: a "squad terminal" window. The squad's summary types out as you
 *   scroll, then its two domains appear with their skill chips popping in,
 *   plus Join Track / Read more links.
 *
 * Reduced motion: shapes swap without the blast, no spin, no typing.
 * Without WebGL the canvas hides and the terminal still works.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import * as THREE from "three";
import { domainShowcases, squadForgeCopy } from "@/lib/data/mistralHome";
import { SQUAD_VOXEL_ICONS, type VoxelRect } from "@/lib/data/squadVoxels";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";

const S = domainShowcases.length;
const VOX = 0.36;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const pad2 = (n: number) => String(n).padStart(2, "0");

/** Grid cells (x, y in 0…23) covered by a rect list. */
function cellsOf(rects: VoxelRect[]) {
  const set = new Set<string>();
  rects.forEach(([x, y, w, h]) => {
    for (let cx = Math.floor(x); cx < Math.ceil(x + w); cx++)
      for (let cy = Math.floor(y); cy < Math.ceil(y + h); cy++) set.add(`${cx},${cy}`);
  });
  return [...set].map((k) => k.split(",").map(Number) as [number, number]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}

const SHAPES = domainShowcases.map((g) => {
  const cells = cellsOf(SQUAD_VOXEL_ICONS[g.icon] ?? SQUAD_VOXEL_ICONS.code ?? []);
  // Two layers deep
  return cells.flatMap(([x, y]) => [
    { p: new THREE.Vector3((x - 11.5) * VOX, (11.5 - y) * VOX, VOX / 2), y },
    { p: new THREE.Vector3((x - 11.5) * VOX, (11.5 - y) * VOX, -VOX / 2), y },
  ]);
});
const COUNT = Math.max(...SHAPES.map((s) => s.length)) + 60;

export default function SquadForgeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const typedRef = useRef<HTMLSpanElement>(null);
  const railRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [noGl, setNoGl] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    } catch {
      renderer = null;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 19);
    scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(4, 6, 8);
    scene.add(key);

    const geom = new THREE.BoxGeometry(VOX * 0.9, VOX * 0.9, VOX * 0.9);
    const mat = new THREE.MeshLambertMaterial();
    const mesh = new THREE.InstancedMesh(geom, mat, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    // Per-squad colours: top rows = first domain accent, bottom rows = second
    const fallback = new THREE.Color(1, 1, 1);
    const palettes = domainShowcases.map((g) => ({
      a: resolveCssColor(g.domains[0]?.accent ?? g.progressColor) ?? fallback,
      b: resolveCssColor(g.domains[1]?.accent ?? g.progressColor) ?? fallback,
      ring: resolveCssColor(g.progressColor) ?? fallback,
    }));

    // Spare voxels: orbit ring slots; random burst directions
    const ringPos = (i: number, t: number) => {
      const a = (i / COUNT) * Math.PI * 2 * 7 + t * 0.25;
      const r = 5.6 + (i % 5) * 0.18;
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(a * 0.5) * 0.5, Math.sin(a) * r * 0.45);
    };
    const burst = Array.from({ length: COUNT }, () =>
      new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(3 + Math.random() * 4)
    );
    const cur = Array.from({ length: COUNT }, (_, i) => ringPos(i, 0));
    const colA = new THREE.Color();
    const colB = new THREE.Color();

    const targetFor = (k: number, i: number, t: number, out: THREE.Vector3, col: THREE.Color) => {
      const shape = SHAPES[k];
      const pal = palettes[k];
      if (i < shape.length) {
        out.copy(shape[i].p);
        col.copy(pal.a).lerp(pal.b, clamp01((shape[i].y - 6) / 12));
      } else {
        out.copy(ringPos(i, t));
        col.copy(pal.ring).multiplyScalar(0.55);
      }
    };

    let viewW = 1;
    let viewH = 1;
    const resize = () => {
      viewW = stage.clientWidth;
      viewH = stage.clientHeight;
      if (!viewW || !viewH || !renderer) return;
      renderer.setSize(viewW, viewH, false);
      camera.aspect = viewW / viewH;
      // Keep the ~12-unit sculpture + ring framed on narrow stages
      camera.position.z = camera.aspect < 1 ? 19 / Math.max(0.55, camera.aspect) : 19;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    let progress = 0;
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      progress = travel > 0 ? clamp01(-r.top / travel) : 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    let mx = 0;
    let my = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const dummy = new THREE.Object3D();
    const pA = new THREE.Vector3();
    const pB = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    let shown = progress;
    let lastActive = -1;
    let lastTyped = -1;
    let spin = 0;
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const time = now / 1000;
      shown += (progress - shown) * (reduced ? 1 : 0.1);
      const s = shown * S * 0.9999;
      const k = Math.min(S - 1, Math.floor(s));
      const t = s - k;
      const next = Math.min(S - 1, k + 1);
      // Morph window at the end of each squad's slice
      let m = k === next ? 0 : smooth(clamp01((t - 0.78) / 0.22));
      if (reduced) m = m > 0.5 ? 1 : 0;
      const shownK = m > 0.5 ? next : k;

      if (shownK !== lastActive) {
        lastActive = shownK;
        setActive(shownK);
        lastTyped = -1;
      }

      // Typewriter: summary types during the first part of the squad's slice
      const localT = shownK === k ? t : 0;
      const text = domainShowcases[shownK].summaryTitle;
      const chars = reduced ? text.length : Math.round(text.length * clamp01((localT + (shownK === k ? 0.05 : 0)) / 0.35));
      if (chars !== lastTyped && typedRef.current) {
        lastTyped = chars;
        typedRef.current.textContent = text.slice(0, Math.max(chars, shownK === k ? 0 : text.length));
      }

      // Rail fill
      railRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${clamp01(s - i).toFixed(3)})`;
      });

      if (!renderer) return;

      const blast = reduced ? 0 : Math.sin(m * Math.PI);
      for (let i = 0; i < COUNT; i++) {
        targetFor(k, i, time, pA, colA);
        targetFor(next, i, time, pB, colB);
        tgt.lerpVectors(pA, pB, m).addScaledVector(burst[i], blast);
        cur[i].lerp(tgt, reduced ? 1 : 0.16);
        dummy.position.copy(cur[i]);
        const r = blast * 3 + (i >= SHAPES[shownK].length ? time : 0);
        dummy.rotation.set(r * (i % 3), r, 0);
        dummy.scale.setScalar(i < SHAPES[shownK].length ? 1 : 0.55);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, colA.lerp(colB, m));
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      spin += ((reduced ? 0 : blast * Math.PI * 2) - spin) * 0.08;
      const idle = reduced ? 0 : Math.sin(time * 0.6) * 0.35;
      group.rotation.y += (idle + spin + mx * 0.35 - group.rotation.y) * 0.08;
      group.rotation.x += ((reduced ? 0 : my * 0.2) - group.rotation.x) * 0.08;
      group.position.y = reduced ? 0 : Math.sin(time * 1.1) * 0.12;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);
    if (!renderer) {
      const id = requestAnimationFrame(() => setNoGl(true));
      return () => {
        cancelAnimationFrame(id);
        cancelAnimationFrame(raf);
      };
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
      geom.dispose();
      mat.dispose();
      mesh.dispose();
      renderer?.dispose();
    };
  }, []);

  const group = domainShowcases[active];
  const jumpTo = (k: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((k + 0.35) / S) * travel, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section ref={sectionRef} aria-labelledby="squad-forge-heading" className="relative z-10 h-[400vh] px-3 sm:px-6">
      <div className="gr-pcb sticky top-0 mx-auto flex h-[100svh] w-full max-w-7xl flex-col border-x border-white/60 pt-20 pb-20 sm:pb-24">
        {/* Header */}
        <div className="flex items-end justify-between gap-6 px-4 pt-3 sm:px-8 lg:px-10">
          <div>
            <p className="font-pixel text-[11px] tracking-wider text-[var(--m-red)] uppercase sm:text-xs">{squadForgeCopy.kicker}</p>
            <h2 id="squad-forge-heading" className="mt-2 font-pixel text-[clamp(1.5rem,3vw,2.6rem)] leading-tight text-white">
              {squadForgeCopy.heading}
            </h2>
            <p className="mt-1 hidden text-sm text-[var(--m-text-secondary)] sm:block">{squadForgeCopy.subheading}</p>
          </div>
          <Link
            href={squadForgeCopy.teamsCtaHref}
            className="gr-press hidden shrink-0 items-center gap-2 border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)] px-3 py-2 font-pixel text-xs text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)] md:inline-flex"
          >
            {squadForgeCopy.teamsCtaLabel}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Progress rail */}
        <nav aria-label="Squads" className="mt-4 grid grid-cols-4 gap-1.5 px-4 sm:gap-3 sm:px-8 lg:px-10">
          {domainShowcases.map((g, k) => (
            <button
              key={g.id}
              type="button"
              onClick={() => jumpTo(k)}
              aria-current={k === active ? "step" : undefined}
              className="group cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
            >
              <span className="relative block h-1.5 overflow-hidden bg-[var(--m-bg-tertiary)]">
                <span
                  ref={(el) => {
                    railRefs.current[k] = el;
                  }}
                  className="absolute inset-0 origin-left"
                  style={{ backgroundColor: g.progressColor, transform: "scaleX(0)" }}
                />
              </span>
              <span
                className="mt-1.5 block truncate font-pixel text-[10px] text-[var(--m-text-muted)] transition-colors group-hover:text-white group-aria-[current=step]:text-white sm:text-[11px]"
              >
                <span style={{ color: g.progressColor }}>{pad2(k + 1)}</span>
                <span className="hidden sm:inline"> · {g.title}</span>
              </span>
            </button>
          ))}
        </nav>

        {/* Forge + terminal */}
        <div className="mt-2 grid min-h-0 flex-1 grid-rows-[minmax(0,0.8fr)_auto] gap-2 px-4 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:grid-rows-1 lg:gap-8 lg:px-10">
          <div ref={stageRef} className="relative min-h-[150px]">
            <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />
            {noGl && (
              <div className="absolute inset-0 flex items-center justify-center font-pixel text-6xl" style={{ color: group.progressColor }}>
                {pad2(active + 1)}
              </div>
            )}
          </div>

          {/* Squad terminal */}
          <div
            className="flex min-h-0 flex-col self-center border bg-[var(--m-bg-secondary)]/95 shadow-[8px_8px_0_rgba(0,0,0,0.5)]"
            style={{ borderColor: group.progressColor }}
            aria-live="polite"
          >
            <div className="flex items-center gap-1.5 border-b border-[var(--m-border)] px-3 py-2">
              <span aria-hidden="true" className="size-2 bg-[var(--m-red)]" />
              <span aria-hidden="true" className="size-2 bg-[var(--m-yellow)]" />
              <span aria-hidden="true" className="size-2 bg-[var(--m-teal-bright)]" />
              <span className="ml-2 font-pixel text-[10px] text-[var(--m-text-muted)] sm:text-[11px]">
                squad_{pad2(active + 1)}.sh — {group.title}
              </span>
            </div>

            <div key={group.id} className="flex min-h-0 flex-col gap-3 overflow-hidden p-4 sm:p-5">
              <h3 className="font-pixel text-lg leading-snug text-white sm:text-2xl">
                <span className="sr-only">{group.summaryTitle}</span>
                <span aria-hidden="true">
                  <span style={{ color: group.progressColor }}>&gt; </span>
                  <span ref={typedRef} />
                  <span className="gr-blink ml-1 inline-block h-[0.85em] w-[0.45em] translate-y-[0.1em] bg-[var(--m-red)]" />
                </span>
              </h3>
              <p className="hidden text-sm leading-relaxed text-[var(--m-text-secondary)] sm:block">{group.highlightLine}</p>

              <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
                {group.domains.map((d, di) => (
                  <div key={d.name} className="border border-[var(--m-border)] bg-[var(--m-bg-primary)] p-2.5 sm:p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-pixel text-xs text-white sm:text-sm">{d.name}</p>
                      <span className="shrink-0 font-pixel text-[9px] text-[var(--m-text-muted)]">{d.shortTag}</span>
                    </div>
                    <ul className="mt-2 flex flex-wrap gap-1" aria-label={`${d.name} skills`}>
                      {d.skills.slice(0, 4).map((skill, si) => (
                        <li
                          key={skill}
                          className="gr-chip-in border px-1.5 py-0.5 font-pixel text-[9px] text-[var(--m-text-secondary)] sm:text-[10px]"
                          style={{ "--i": di * 4 + si, borderColor: d.accent } as CSSProperties}
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Link
                  href={squadForgeCopy.joinCtaHref}
                  className="gr-press inline-flex min-h-10 items-center gap-2 px-4 font-pixel text-xs text-[var(--m-bg-primary)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  style={{ backgroundColor: group.progressColor }}
                >
                  {squadForgeCopy.joinCtaLabel}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href={squadForgeCopy.moreCtaHref}
                  className="inline-flex min-h-10 items-center border border-[var(--m-border-strong)] px-4 font-pixel text-xs text-white transition-colors hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
                >
                  {squadForgeCopy.moreCtaLabel}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
