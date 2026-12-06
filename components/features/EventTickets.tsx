"use client";

/**
 * Geek Room — Event Tickets (/events, three.js)
 *
 * A clean 3D stack of event tickets beside the /events heading, in the simple
 * style of the other redesigned pages (DESIGN_SYSTEM §22–§25).
 *
 * - One canvas-textured ticket per upcoming event (date stub, perforation,
 *   category, title, venue), plus a dashed "more soon" ticket at the back.
 *   Text comes straight from lib/data/events.ts — placeholders stay visible as
 *   placeholders.
 * - The stack fans out slightly in depth. Every few seconds the front ticket
 *   lifts and slides to the back (a shuffle); clicking the stack shuffles now.
 * - One teal accent, a soft glow, gentle sway and mouse parallax.
 *
 * Decorative: the canvas is aria-hidden; the HTML event cards below carry the
 * content. Reduced motion: no auto-shuffle, sway or parallax (a click still
 * shuffles, instantly). Without WebGL nothing renders here.
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Event, EventsPageCopy } from "@/lib/types";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";

const T_W = 3.6;
const T_H = 1.6;
const TEX_W = 1024;
const TEX_H = 455;
const STUB = 270; // stub width in texture px
const SHUFFLE_MS = 3200;
const MOVE_S = 0.9;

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

function cssColorString(token: string, fallback: string) {
  const c = resolveCssColor(token);
  return c ? `#${c.getHexString(THREE.SRGBColorSpace)}` : fallback;
}

/** Day / month / year parts in India time, independent of the viewer's zone. */
function dateParts(iso: string) {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(d);
  return { day: f({ day: "2-digit" }), month: f({ month: "short" }).toUpperCase(), year: f({ year: "numeric" }) };
}

export interface EventTicketsProps {
  events: Event[];
  copy: EventsPageCopy;
}

export default function EventTickets({ events, copy }: EventTicketsProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [noWebgl, setNoWebgl] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      requestAnimationFrame(() => setNoWebgl(true));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const disposables: Array<{ dispose: () => void }> = [renderer];
    const track = <T extends { dispose: () => void }>(o: T) => {
      disposables.push(o);
      return o;
    };

    const fb = new THREE.Color(1, 1, 1);
    const cTeal = resolveCssColor("var(--m-teal-bright)") ?? fb;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    const group = new THREE.Group();
    scene.add(group);

    // soft glow behind the stack
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 256;
    const gctx = glowCanvas.getContext("2d");
    if (gctx) {
      const grad = gctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, `#${cTeal.getHexString(THREE.SRGBColorSpace)}`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 256, 256);
    }
    const glowTex = track(new THREE.CanvasTexture(glowCanvas));
    glowTex.colorSpace = THREE.SRGBColorSpace;
    const glow = new THREE.Sprite(
      track(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }))
    );
    glow.scale.setScalar(7);
    glow.position.z = -2.5;
    scene.add(glow);

    // ---------- tickets ----------
    type Ticket = { mesh: THREE.Mesh; slot: number; moveStart: number };
    const items: Array<Event | null> = [...events, null]; // null = "more soon"
    const count = items.length;
    const geom = track(new THREE.PlaneGeometry(T_W, T_H));
    const canvases: HTMLCanvasElement[] = [];
    const textures: THREE.CanvasTexture[] = [];
    const tickets: Ticket[] = items.map((_, i) => {
      const c = document.createElement("canvas");
      c.width = TEX_W;
      c.height = TEX_H;
      const t = track(new THREE.CanvasTexture(c));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      canvases.push(c);
      textures.push(t);
      const mesh = new THREE.Mesh(geom, track(new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide })));
      group.add(mesh);
      return { mesh, slot: i, moveStart: -1 };
    });

    const drawTickets = () => {
      const rs = getComputedStyle(document.documentElement);
      const pixel = rs.getPropertyValue("--font-pixelify-sans").trim() || "monospace";
      const mono = rs.getPropertyValue("--font-geist-mono").trim() || "monospace";
      const cPanel = cssColorString("var(--m-bg-secondary)", "#121622");
      const cPanel2 = cssColorString("var(--m-bg-tertiary)", "#191f30");
      const cText = cssColorString("var(--m-text-primary)", "#ffffff");
      const cMuted = cssColorString("var(--m-text-muted)", "#b4bdd1");
      const cAccent = cssColorString("var(--m-teal-bright)", "#33d6e0");
      const cLine = cssColorString("var(--m-border-strong)", "#3b476b");
      const cBg = cssColorString("var(--m-bg-primary)", "#0b0d14");

      items.forEach((ev, i) => {
        const ctx = canvases[i].getContext("2d");
        if (!ctx) return;
        const more = ev === null;
        ctx.clearRect(0, 0, TEX_W, TEX_H);
        // ticket body with notches at the perforation
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, TEX_W, TEX_H);
        ctx.arc(STUB, 0, 26, 0, Math.PI * 2);
        ctx.arc(STUB, TEX_H, 26, 0, Math.PI * 2);
        ctx.clip("evenodd");
        // solid body (only the notches are transparent) so back tickets never show through
        ctx.fillStyle = more ? cBg : cPanel;
        ctx.fillRect(0, 0, TEX_W, TEX_H);
        ctx.fillStyle = more ? cBg : cPanel2;
        ctx.fillRect(0, 0, STUB, TEX_H);
        ctx.restore();
        ctx.strokeStyle = more ? cLine : cAccent;
        ctx.lineWidth = 4;
        ctx.setLineDash(more ? [22, 14] : []);
        ctx.strokeRect(4, 4, TEX_W - 8, TEX_H - 8);
        // perforation
        ctx.setLineDash([10, 12]);
        ctx.strokeStyle = cLine;
        ctx.beginPath();
        ctx.moveTo(STUB, 34);
        ctx.lineTo(STUB, TEX_H - 34);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.textAlign = "center";

        if (more) {
          ctx.fillStyle = cLine;
          ctx.font = `150px ${pixel}`;
          ctx.fillText("+", STUB / 2, TEX_H / 2 + 50);
          ctx.textAlign = "left";
          ctx.fillStyle = cMuted;
          ctx.font = `30px ${mono}`;
          ctx.fillText(copy.moreSoonLabel, STUB + 50, 120);
          ctx.font = `56px ${pixel}`;
          ctx.fillText(copy.moreSoonTitle, STUB + 50, 250);
        } else {
          const { day, month, year } = dateParts(ev.date);
          ctx.fillStyle = cAccent;
          ctx.font = `30px ${mono}`;
          ctx.fillText(month, STUB / 2, 120);
          ctx.fillStyle = cText;
          ctx.font = `130px ${pixel}`;
          ctx.fillText(day, STUB / 2, 260);
          ctx.fillStyle = cMuted;
          ctx.font = `28px ${mono}`;
          ctx.fillText(year, STUB / 2, 320);

          ctx.textAlign = "left";
          const x = STUB + 50;
          ctx.fillStyle = cAccent;
          ctx.font = `28px ${mono}`;
          ctx.fillText(`${ev.category} · ${copy.audienceLabels[ev.audience].toLowerCase()}`, x, 96);
          ctx.fillStyle = cText;
          ctx.font = `58px ${pixel}`;
          const lines = wrapLines(ctx, ev.title, TEX_W - x - 50).slice(0, 2);
          lines.forEach((l, n) => ctx.fillText(l, x, 180 + n * 66));
          ctx.fillStyle = cMuted;
          ctx.font = `30px ${mono}`;
          ctx.fillText(ev.venue ?? copy.venuePending, x, TEX_H - 70);
        }
        textures[i].needsUpdate = true;
      });
    };
    drawTickets();
    document.fonts?.ready.then(() => drawTickets()).catch(() => {});

    // slot 0 = front of the stack
    const slotPos = (slot: number, out: THREE.Vector3) =>
      out.set(slot * 0.32, slot * 0.22, -slot * 0.55);

    // ---------- sizing ----------
    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      camera.position.set(0.4, 0.3, Math.max(7, (T_W * 0.7) / halfW));
      camera.lookAt(0.35, 0.25, -0.6);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // ---------- shuffle ----------
    let lastShuffle = -1;
    const shuffle = (now: number) => {
      if (count < 2) return;
      tickets.forEach((t) => {
        if (t.slot === 0) {
          t.slot = count - 1;
          t.moveStart = now;
        } else t.slot -= 1;
      });
      lastShuffle = now;
    };

    // ---------- pointer ----------
    const parallax = new THREE.Vector2();
    let down: { x: number; y: number } | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced) return;
      const r = canvas.getBoundingClientRect();
      parallax.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const onLeave = () => parallax.set(0, 0);
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY });
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved < 8) shuffle(performance.now());
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(stage);

    // ---------- loop ----------
    let raf = 0;
    let last = -1;
    const target = new THREE.Vector3();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (last < 0) last = lastShuffle = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const t = reduced ? 0 : now / 1000;
      if (!reduced && now - lastShuffle > SHUFFLE_MS) shuffle(now);

      const k = reduced ? 1 : 1 - Math.exp(-dt * 6);
      tickets.forEach((tk) => {
        slotPos(tk.slot, target);
        // the ticket going to the back lifts up in an arc and tilts
        let lift = 0;
        if (tk.moveStart >= 0 && !reduced) {
          const p = (now - tk.moveStart) / 1000 / MOVE_S;
          if (p < 1) lift = Math.sin(p * Math.PI);
          else tk.moveStart = -1;
        }
        target.y += lift * 1.1;
        target.x -= lift * 0.9;
        tk.mesh.position.lerp(target, k);
        tk.mesh.rotation.z += (lift * 0.25 - 0.06 - tk.mesh.rotation.z) * k;
        tk.mesh.rotation.x += (-lift * 0.3 - tk.mesh.rotation.x) * k;
        tk.mesh.renderOrder = count - tk.slot;
      });

      group.rotation.y += (-0.32 + Math.sin(t * 0.4) * 0.06 + parallax.x * 0.15 - group.rotation.y) * (1 - Math.exp(-dt * 4));
      group.rotation.x += (0.08 - parallax.y * 0.08 - group.rotation.x) * (1 - Math.exp(-dt * 4));
      group.position.y = Math.sin(t * 0.9) * 0.06;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      disposables.forEach((d) => d.dispose());
    };
  }, [events, copy]);

  if (noWebgl) return null;

  return (
    <div className="relative">
      <div ref={stageRef} className="h-[280px] w-full sm:h-[380px] lg:h-[440px]">
        <canvas ref={canvasRef} aria-hidden="true" className="block size-full cursor-pointer" />
      </div>
      <p aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 font-pixel text-[11px] tracking-widest whitespace-nowrap text-[var(--m-text-muted)] uppercase">
        {copy.shuffleHint}
      </p>
    </div>
  );
}
