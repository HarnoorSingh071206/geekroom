"use client";

/**
 * Geek Room — Commit Tunnel (/archive, three.js)
 *
 * The society's history as a quiet 3D `git log` you glide down. Replaces
 * ArchiveTimeline on /archive (ArchiveTimeline.tsx is kept on disk).
 * Chapters: `societyStory.milestones` (lib/data/society.ts). Copy:
 * `archiveCopy` (lib/data/archive.ts).
 *
 * Kept deliberately simple (the first, busier version was cleaned up on
 * 2026-12-06 at the user's request):
 * - Tall section (≈90vh per stop) with a sticky 100svh stage, like the
 *   homepage three.js family (DESIGN_SYSTEM §21).
 * - One thin glowing line on the floor is the `main` branch. Each chapter is
 *   a small commit node with one clean card floating above it. Faint
 *   wireframe frames along the line give depth; fog hides the far end.
 *   After the last chapter the line turns dashed and ends at HEAD, an
 *   outlined "next chapter" card.
 * - Scroll stops: intro → one per chapter → HEAD. The camera dwells at each
 *   stop and glides straight down the line between them; a card fades out as
 *   the camera reaches it. Tiny mouse parallax, nothing else moves.
 * - HTML: the header at the start, then a minimal caption (step buttons +
 *   the active chapter's description in an aria-live region) and a 1px
 *   progress line. Clicking a card also jumps to it.
 *
 * Reduced motion and no-WebGL ("still" mode): no tall scroll and no glide;
 * the stage is one screen and the step buttons switch chapters instantly.
 * Without WebGL the canvas hides and the caption carries all content.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { ArrowLeft } from "lucide-react";
import { archiveCopy } from "@/lib/data/archive";
import type { StoryMilestone } from "@/lib/types";
import { MistralSlideButton } from "@/components/ui/MistralUI";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";

const SPACING = 14; // world units between commits
const VIEW_DIST = 7; // camera distance in front of a commit
const FLOOR = -1.6;
const CARD_W = 4;
const CARD_H = 2.4;
const CARD_Y = 0.75;
const TEX_W = 1024;
const TEX_H = 614;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const pad = (n: number) => String(n).padStart(2, "0");

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  });
  if (line) lines.push(line);
  return lines;
}

/** Resolve a CSS colour token to a hex string for canvas drawing. */
function cssColorString(token: string, fallback: string) {
  const c = resolveCssColor(token);
  return c ? `#${c.getHexString(THREE.SRGBColorSpace)}` : fallback;
}

export interface CommitTunnelProps {
  milestones: StoryMilestone[];
}

export default function CommitTunnel({ milestones }: CommitTunnelProps) {
  const N = milestones.length;
  const STOPS = N + 2; // intro, one per chapter, HEAD

  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  // -1 = intro, 0..N-1 = chapter, N = HEAD
  const [active, setActive] = useState(-1);
  const [still, setStill] = useState(false);
  const stillRef = useRef(false);
  const stillStopRef = useRef(0);

  /** Jump to a stop: scrolls in glide mode, switches instantly in still mode. */
  const go = useCallback(
    (k: number) => {
      if (stillRef.current) {
        stillStopRef.current = k + 1;
        setActive(k);
        return;
      }
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      const top = window.scrollY + r.top + travel * ((k + 1) / (STOPS - 1));
      window.scrollTo({ top, behavior: "smooth" });
    },
    [STOPS]
  );
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  }, [go]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced = prefersReducedMotion();
    const enterStill = () => {
      stillRef.current = true;
      // deferred so state is not set synchronously inside the effect
      requestAnimationFrame(() => setStill(true));
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      canvas.style.display = "none";
      enterStill();
      return;
    }
    if (reduced) enterStill();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // ---------- scroll progress ----------
    let progress = 0;
    const onScroll = () => {
      if (stillRef.current) return;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      progress = travel > 0 ? clamp01(-r.top / travel) : 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ---------- colours (all from tokens) ----------
    const fb = new THREE.Color(1, 1, 1);
    const tok = (t: string) => resolveCssColor(t) ?? fb.clone();
    const cBg = tok("var(--m-bg-primary)");
    const cFrame = tok("var(--m-border-strong)");
    const cTeal = tok("var(--m-teal-bright)");

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(cBg, 6, 34);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);

    const disposables: Array<{ dispose: () => void }> = [renderer];
    const track = <T extends { dispose: () => void }>(o: T) => {
      disposables.push(o);
      return o;
    };

    // ---------- layout ----------
    const zc = (i: number) => -i * SPACING; // commit i (i = N is HEAD)
    const zHead = zc(N);
    const lastZ = zc(N - 1);
    const stopZ = (k: number) => (k === 0 ? 15 : zc(k - 1) + VIEW_DIST);

    // ---------- the branch: one solid line, dashed after the last commit ----------
    const lineMat = track(new THREE.MeshBasicMaterial({ color: cTeal }));
    const solidLen = 22 - lastZ;
    const solid = new THREE.Mesh(track(new THREE.BoxGeometry(0.035, 0.035, solidLen)), lineMat);
    solid.position.set(0, FLOOR, 22 - solidLen / 2);
    scene.add(solid);
    const dashGeom = track(new THREE.BoxGeometry(0.035, 0.035, 0.6));
    for (let z = lastZ - 1; z > zHead + 0.4; z -= 1.2) {
      const d = new THREE.Mesh(dashGeom, lineMat);
      d.position.set(0, FLOOR, z - 0.3);
      scene.add(d);
    }

    // ---------- faint wireframe frames for depth ----------
    const frameGeom = track(
      new THREE.EdgesGeometry(track(new THREE.PlaneGeometry(9, 5.6)))
    );
    const frameMat = track(new THREE.LineBasicMaterial({ color: cFrame, transparent: true, opacity: 0.55 }));
    for (let z = 18; z > zHead - 8; z -= SPACING / 2) {
      const f = new THREE.LineSegments(frameGeom, frameMat);
      f.position.set(0, FLOOR + 2.8, z);
      scene.add(f);
    }

    // ---------- commit nodes ----------
    const nodeGeom = track(new THREE.BoxGeometry(0.2, 0.2, 0.2));
    const nodeMat = track(new THREE.MeshBasicMaterial({ color: cTeal }));
    const nodes: THREE.Mesh[] = [];
    for (let i = 0; i < N; i++) {
      const n = new THREE.Mesh(nodeGeom, nodeMat);
      n.position.set(0, FLOOR + 0.1, zc(i));
      n.rotation.y = Math.PI / 4;
      scene.add(n);
      nodes.push(n);
    }
    const headNode = new THREE.LineSegments(
      track(new THREE.EdgesGeometry(nodeGeom)),
      track(new THREE.LineBasicMaterial({ color: cTeal }))
    );
    headNode.position.set(0, FLOOR + 0.1, zHead);
    headNode.rotation.y = Math.PI / 4;
    scene.add(headNode);

    // ---------- cards (canvas textures) ----------
    const cardGeom = track(new THREE.PlaneGeometry(CARD_W, CARD_H));
    const canvases: HTMLCanvasElement[] = [];
    const textures: THREE.CanvasTexture[] = [];
    const cards: THREE.Mesh[] = [];
    for (let i = 0; i <= N; i++) {
      const c = document.createElement("canvas");
      c.width = TEX_W;
      c.height = TEX_H;
      const t = track(new THREE.CanvasTexture(c));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      canvases.push(c);
      textures.push(t);
      const mat = track(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
      const card = new THREE.Mesh(cardGeom, mat);
      card.position.set(0, CARD_Y, zc(i));
      card.userData.stop = i; // chapter index (N = HEAD)
      scene.add(card);
      cards.push(card);
    }

    const drawCards = () => {
      const rs = getComputedStyle(document.documentElement);
      const pixel = rs.getPropertyValue("--font-pixelify-sans").trim() || "monospace";
      const mono = rs.getPropertyValue("--font-geist-mono").trim() || "monospace";
      const cPanel = cssColorString("var(--m-bg-secondary)", "#121622");
      const cText = cssColorString("var(--m-text-primary)", "#ffffff");
      const cMuted = cssColorString("var(--m-text-muted)", "#b4bdd1");
      const cAccent = cssColorString("var(--m-teal-bright)", "#33d6e0");

      const base = (ctx: CanvasRenderingContext2D, dashed: boolean) => {
        ctx.clearRect(0, 0, TEX_W, TEX_H);
        ctx.globalAlpha = dashed ? 0.4 : 0.92;
        ctx.fillStyle = cPanel;
        ctx.fillRect(4, 4, TEX_W - 8, TEX_H - 8);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = cAccent;
        ctx.lineWidth = 4;
        ctx.setLineDash(dashed ? [24, 16] : []);
        ctx.strokeRect(6, 6, TEX_W - 12, TEX_H - 12);
        ctx.setLineDash([]);
        ctx.textAlign = "left";
      };
      const fit = (ctx: CanvasRenderingContext2D, text: string, family: string, max: number, maxW: number) => {
        let size = max;
        do {
          ctx.font = `${size}px ${family}`;
          if (ctx.measureText(text).width <= maxW) break;
          size -= 4;
        } while (size > 28);
        return size;
      };

      milestones.forEach((m, i) => {
        const ctx = canvases[i].getContext("2d");
        if (!ctx) return;
        base(ctx, false);
        ctx.font = `50px ${pixel}`;
        const lines = wrapLines(ctx, m.title, TEX_W - 128).slice(0, 3);
        const size = fit(ctx, m.period, pixel, 104, TEX_W - 128);
        // label + period + title block, centred vertically on the card
        const blockH = 30 + 34 + size + 30 + lines.length * 62;
        const top = (TEX_H - blockH) / 2;
        ctx.fillStyle = cMuted;
        ctx.font = `30px ${mono}`;
        ctx.fillText(`chapter ${pad(i + 1)} / ${pad(N)}`, 64, top + 30);
        ctx.fillStyle = cAccent;
        ctx.font = `${size}px ${pixel}`;
        ctx.fillText(m.period, 64, top + 64 + size);
        ctx.fillStyle = cText;
        ctx.font = `50px ${pixel}`;
        lines.forEach((line, l) => ctx.fillText(line, 64, top + 64 + size + 30 + 50 + l * 62));
        textures[i].needsUpdate = true;
      });

      const ctx = canvases[N].getContext("2d");
      if (ctx) {
        base(ctx, true);
        ctx.fillStyle = cMuted;
        ctx.font = `30px ${mono}`;
        ctx.fillText(`${archiveCopy.headLabel} · ${archiveCopy.headStatus}`, 64, 190);
        ctx.fillStyle = cAccent;
        ctx.font = `104px ${pixel}`;
        ctx.fillText(archiveCopy.headLabel, 64, 330);
        ctx.fillStyle = cText;
        ctx.font = `56px ${pixel}`;
        ctx.fillText(archiveCopy.headTitle, 64, 430);
        textures[N].needsUpdate = true;
      }
    };
    drawCards();
    document.fonts?.ready.then(() => drawCards()).catch(() => {});

    // ---------- sizing ----------
    let portrait = false;
    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      portrait = camera.aspect < 0.9;
      camera.fov = portrait ? 62 : 46;
      camera.updateProjectionMatrix();
      cards.forEach((c) => c.scale.setScalar(portrait ? 0.82 : 1));
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // ---------- pointer: parallax, hover, click ----------
    const ndc = new THREE.Vector2(9, 9);
    const parallax = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const pickCard = () => {
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(cards.filter((c) => c.visible), false)[0];
      return hit ? (hit.object.userData.stop as number) : null;
    };
    const setNdc = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const onMove = (e: PointerEvent) => {
      setNdc(e);
      if (e.pointerType === "mouse") {
        if (!reduced) parallax.set(ndc.x, ndc.y);
        canvas.style.cursor = pickCard() !== null ? "pointer" : "";
      }
    };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 8) return; // a drag / scroll gesture, not a tap
      setNdc(e);
      const k = pickCard();
      if (k !== null) goRef.current(k);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);

    // Pause rendering while the stage is off screen
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(stage);

    // ---------- frame loop ----------
    let shown = 0;
    let lastActive = -2;
    const camPos = new THREE.Vector3(0, 0, stopZ(0));
    const look = new THREE.Vector3();
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const time = reduced ? 0 : now / 1000;
      const isStill = stillRef.current;

      // s: continuous stop index (0 = intro … STOPS-1 = HEAD)
      const target = isStill ? stillStopRef.current : progress * (STOPS - 1);
      // frame-rate independent easing
      shown += (target - shown) * (isStill ? 1 : 1 - Math.exp(-dt * 4.5));
      const k = Math.min(STOPS - 2, Math.floor(shown));
      const e = smooth(clamp01((shown - k - 0.2) / 0.6)); // dwell at each stop
      const camZ = THREE.MathUtils.lerp(stopZ(k), stopZ(k + 1), e);

      const a = Math.max(-1, Math.min(N, Math.round(k + e) - 1));
      if (a !== lastActive) {
        lastActive = a;
        setActive(a);
      }
      if (meterRef.current) meterRef.current.style.transform = `scaleX(${(shown / (STOPS - 1)).toFixed(3)})`;

      camPos.set(parallax.x * 0.3, (portrait ? 0.2 : 0.3) + parallax.y * 0.18, camZ);
      camera.position.lerp(camPos, isStill ? 1 : 1 - Math.exp(-dt * 9));
      look.set(0, portrait ? 0.75 : 0.55, camZ - VIEW_DIST - 2);
      camera.lookAt(look);

      // the active commit node is a little larger
      // and a node hides as the camera passes over it
      nodes.forEach((n, i) => {
        n.scale.setScalar(i === a ? 1.4 : 1);
        n.visible = camera.position.z - n.position.z > 2.5;
      });
      headNode.scale.setScalar(a === N ? 1.4 : 1);

      // cards: gentle float; active one full strength; fade as the camera reaches it
      cards.forEach((card, i) => {
        card.position.y = CARD_Y + (portrait ? 0.45 : 0) + Math.sin(time * 0.9 + i) * 0.04;
        const m = card.material as THREE.MeshBasicMaterial;
        const near = clamp01((camera.position.z - card.position.z - 1.5) / 3);
        const focus = (card.userData.focus as number | undefined) ?? 0.35;
        const nextFocus = focus + ((i === a ? 1 : 0.35) - focus) * (isStill ? 1 : 1 - Math.exp(-dt * 7));
        card.userData.focus = nextFocus;
        m.opacity = nextFocus * near;
        card.visible = m.opacity > 0.01;
      });

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      disposables.forEach((d) => d.dispose());
    };
  }, [milestones, N, STOPS]);

  const activeMilestone = active >= 0 && active < N ? milestones[active] : null;
  const atHead = active === N;
  const atIntro = active < 0;

  const stepClass =
    "min-h-10 cursor-pointer border-b-2 px-2 font-pixel text-xs tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)] sm:min-h-9";
  const stepState = (on: boolean) =>
    on
      ? "border-[var(--m-teal-bright)] text-white"
      : "border-transparent text-[var(--m-text-muted)] hover:text-white";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="archive-heading"
      className="relative px-3 sm:px-6"
      style={still ? undefined : { height: `${STOPS * 90}vh` }}
    >
      <div
        className={`gr-pcb ${still ? "relative" : "sticky top-0"} mx-auto h-[100svh] min-h-[600px] w-full max-w-7xl overflow-hidden border-x border-white/60`}
      >
        <div ref={stageRef} className="absolute inset-0">
          <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />
        </div>

        {/* Header — shown at the start, fades once the glide begins */}
        <div className="pointer-events-none relative z-10 px-5 pt-24 sm:px-8 lg:px-10">
          <Link
            href="/"
            className="pointer-events-auto inline-flex min-h-9 items-center gap-1 font-pixel text-xs tracking-wider text-[var(--m-text-muted)] uppercase transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> {archiveCopy.backLabel}
          </Link>
          <div
            data-on={atIntro}
            className="invisible mt-3 max-w-xl -translate-y-3 opacity-0 transition-[opacity,transform,visibility] duration-500 data-[on=true]:visible data-[on=true]:translate-y-0 data-[on=true]:opacity-100"
          >
            <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] uppercase sm:text-sm">{archiveCopy.kicker}</p>
            <h1 id="archive-heading" className="mt-2 font-pixel text-[2rem] leading-[1.1] text-white sm:text-5xl lg:text-[3.25rem]">
              {archiveCopy.headingLead} <span className="text-[var(--m-teal-bright)]">{archiveCopy.headingAccent}</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--m-text-muted)] sm:text-base">{archiveCopy.intro}</p>
          </div>
        </div>

        {/* Caption: step buttons + active chapter */}
        <div className="absolute inset-x-3 bottom-3 z-10 bg-[color-mix(in_srgb,var(--m-bg-primary)_85%,transparent)] p-3 backdrop-blur-sm sm:inset-x-auto sm:bottom-6 sm:left-8 sm:w-[420px] sm:bg-transparent sm:p-0 sm:backdrop-blur-none lg:left-10">
          <div role="group" aria-label="Chapters" className="flex flex-wrap gap-1">
            {milestones.map((m, i) => (
              <button
                key={`${m.period}-${i}`}
                type="button"
                onClick={() => go(i)}
                aria-label={`Chapter ${i + 1}: ${m.title}`}
                aria-current={i === active ? "step" : undefined}
                className={`${stepClass} ${stepState(i === active)}`}
              >
                {pad(i + 1)}
              </button>
            ))}
            <button
              type="button"
              onClick={() => go(N)}
              aria-label={`${archiveCopy.headLabel}: ${archiveCopy.headTitle}`}
              aria-current={atHead ? "step" : undefined}
              className={`${stepClass} ${stepState(atHead)}`}
            >
              {archiveCopy.headLabel}
            </button>
          </div>

          <div aria-live="polite" className="mt-3 min-h-[4.5rem]">
            {activeMilestone && (
              <>
                <p className="font-pixel text-[11px] tracking-widest text-[var(--m-teal-bright)] uppercase">
                  {activeMilestone.period} · {pad(active + 1)}/{pad(N)}
                </p>
                <p className="mt-1 font-pixel text-sm text-white sm:hidden">{activeMilestone.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--m-text-muted)]">{activeMilestone.description}</p>
              </>
            )}
            {atHead && (
              <>
                <p className="text-sm leading-relaxed text-[var(--m-text-muted)]">{archiveCopy.closingNote}</p>
                <div className="mt-3">
                  <MistralSlideButton href={archiveCopy.ctaHref} label={archiveCopy.ctaLabel} variant="invert" />
                </div>
              </>
            )}
            {atIntro && (
              <p className="font-pixel text-[11px] tracking-widest text-[var(--m-text-muted)] uppercase">
                {still ? archiveCopy.pickHint : archiveCopy.scrollHint}
              </p>
            )}
          </div>
        </div>

        {/* 1px progress line */}
        {!still && (
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 h-px bg-[var(--m-border)]">
            <span
              ref={meterRef}
              className="block h-full origin-left bg-[var(--m-teal-bright)]"
              style={{ transform: "scaleX(0)" }}
            />
          </span>
        )}
      </div>
    </section>
  );
}
