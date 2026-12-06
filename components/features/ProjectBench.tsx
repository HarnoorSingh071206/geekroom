"use client";

/**
 * Geek Room — Project Bench (/projects, three.js)
 *
 * A clean 3D shelf of project cards, in the simple style of the archive's
 * Commit Tunnel (DESIGN_SYSTEM §22, §23).
 *
 * - Every project in lib/data/projects.ts becomes a solid card on a gentle
 *   arc. The arc is topped up with dashed "open slot" cards (at least one,
 *   at least three cards in all): an invitation to pitch a project, never an
 *   invented one.
 * - One teal accent, a faint floor ring, fog. Cards float slowly; the group
 *   sways a little and follows the mouse (parallax).
 * - Hover lifts a card and shows a pointer; click scrolls to the matching
 *   HTML card below (`#project-<id>`, or `#open-slot` for an open slot).
 *   The HTML cards are the accessible content; the canvas is aria-hidden.
 *
 * Reduced motion: no float, sway or parallax (hover still lifts a card).
 * Without WebGL the stage is not rendered; the HTML below carries everything.
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { Project, ProjectsPageCopy } from "@/lib/types";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";

const CARD_W = 3.2;
const CARD_H = 2;
const TEX_W = 1024;
const TEX_H = 640;
const RADIUS = 10;
const ANGLE = 0.36; // radians between cards on the arc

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

type Slot = { kind: "project"; project: Project } | { kind: "open" };

export interface ProjectBenchProps {
  projects: Project[];
  copy: ProjectsPageCopy;
}

export default function ProjectBench({ projects, copy }: ProjectBenchProps) {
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

    // ---------- slots: real projects, then open slots ----------
    const slots: Slot[] = projects.map((project) => ({ kind: "project" as const, project }));
    const total = Math.max(3, projects.length + 1);
    while (slots.length < total) slots.push({ kind: "open" });
    // Arc positions filled from the middle outward (mid, mid+1, mid-1, …),
    // so projects sit in the centre and open slots at the edges.
    const mid = Math.floor((total - 1) / 2);
    const positions: number[] = [mid];
    for (let d = 1; positions.length < total; d++) {
      if (mid + d < total) positions.push(mid + d);
      if (mid - d >= 0 && positions.length < total) positions.push(mid - d);
    }
    const placed: number[] = new Array(total);
    positions.forEach((pos, n) => (placed[pos] = n));

    // ---------- scene ----------
    const fb = new THREE.Color(1, 1, 1);
    const tok = (t: string) => resolveCssColor(t) ?? fb.clone();
    const cBg = tok("var(--m-bg-primary)");
    const cTeal = tok("var(--m-teal-bright)");
    const cFrame = tok("var(--m-border-strong)");

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(cBg, 8, 22);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
    const group = new THREE.Group();
    scene.add(group);

    // faint floor ring under the arc
    const ringPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.sin(a) * RADIUS, -1.5, Math.cos(a) * RADIUS - RADIUS));
    }
    const ring = new THREE.Line(
      track(new THREE.BufferGeometry().setFromPoints(ringPts)),
      track(new THREE.LineBasicMaterial({ color: cFrame }))
    );
    group.add(ring);

    // ---------- cards ----------
    const cardGeom = track(new THREE.PlaneGeometry(CARD_W, CARD_H));
    const baseGeom = track(new THREE.BoxGeometry(0.9, 0.03, 0.03));
    const baseMat = track(new THREE.MeshBasicMaterial({ color: cTeal }));
    const baseOpenMat = track(new THREE.MeshBasicMaterial({ color: cFrame }));
    type Card = { mesh: THREE.Mesh; slot: Slot; hover: number; baseY: number };
    const cards: Card[] = [];
    const canvases: HTMLCanvasElement[] = [];
    const textures: THREE.CanvasTexture[] = [];

    placed.forEach((slotIndex, p) => {
      const slot = slots[slotIndex];
      const c = document.createElement("canvas");
      c.width = TEX_W;
      c.height = TEX_H;
      const t = track(new THREE.CanvasTexture(c));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      canvases.push(c);
      textures.push(t);
      const mat = track(new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
      const mesh = new THREE.Mesh(cardGeom, mat);
      const theta = (p - (total - 1) / 2) * ANGLE;
      mesh.position.set(Math.sin(theta) * RADIUS, 0.15, Math.cos(theta) * RADIUS - RADIUS);
      mesh.rotation.y = theta;
      mesh.userData.index = cards.length;
      group.add(mesh);
      // a short glowing line under each card
      const base = new THREE.Mesh(baseGeom, slot.kind === "project" ? baseMat : baseOpenMat);
      base.position.set(mesh.position.x, -1.5, mesh.position.z);
      base.rotation.y = theta;
      group.add(base);
      cards.push({ mesh, slot, hover: 0, baseY: 0.15 });
    });

    const drawCards = () => {
      const rs = getComputedStyle(document.documentElement);
      const pixel = rs.getPropertyValue("--font-pixelify-sans").trim() || "monospace";
      const mono = rs.getPropertyValue("--font-geist-mono").trim() || "monospace";
      const cPanel = cssColorString("var(--m-bg-secondary)", "#121622");
      const cText = cssColorString("var(--m-text-primary)", "#ffffff");
      const cMuted = cssColorString("var(--m-text-muted)", "#b4bdd1");
      const cAccent = cssColorString("var(--m-teal-bright)", "#33d6e0");
      const cLine = cssColorString("var(--m-border-strong)", "#3b476b");

      cards.forEach((card, i) => {
        const ctx = canvases[i].getContext("2d");
        if (!ctx) return;
        const open = card.slot.kind === "open";
        ctx.clearRect(0, 0, TEX_W, TEX_H);
        ctx.globalAlpha = open ? 0.45 : 0.94;
        ctx.fillStyle = cPanel;
        ctx.fillRect(4, 4, TEX_W - 8, TEX_H - 8);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = open ? cLine : cAccent;
        ctx.lineWidth = 4;
        ctx.setLineDash(open ? [24, 16] : []);
        ctx.strokeRect(6, 6, TEX_W - 12, TEX_H - 12);
        ctx.setLineDash([]);
        ctx.textAlign = "left";

        if (card.slot.kind === "open") {
          ctx.fillStyle = cMuted;
          ctx.font = `30px ${mono}`;
          ctx.fillText(copy.openSlotLabel.toLowerCase(), 64, 100);
          ctx.fillStyle = cLine;
          ctx.font = `200px ${pixel}`;
          ctx.fillText("+", 64, 360);
          ctx.fillStyle = cMuted;
          ctx.font = `52px ${pixel}`;
          ctx.fillText(copy.openSlotTitle, 64, 500);
        } else {
          const p = card.slot.project;
          ctx.fillStyle = cAccent;
          ctx.font = `30px ${mono}`;
          ctx.fillText(`● ${copy.statusLabels[p.status].toLowerCase()}`, 64, 100);
          ctx.fillStyle = cText;
          ctx.font = `66px ${pixel}`;
          const titleLines = wrapLines(ctx, p.title, TEX_W - 128).slice(0, 2);
          titleLines.forEach((l, n) => ctx.fillText(l, 64, 200 + n * 76));
          ctx.fillStyle = cMuted;
          ctx.font = `36px ${mono}`;
          const descTop = 200 + titleLines.length * 76 + 14;
          wrapLines(ctx, p.description, TEX_W - 128)
            .slice(0, 3)
            .forEach((l, n) => ctx.fillText(l, 64, descTop + n * 48));
          // tech chips along the bottom
          let x = 64;
          ctx.font = `26px ${mono}`;
          for (const tech of p.techStack) {
            const w = ctx.measureText(tech).width + 32;
            if (x + w > TEX_W - 64) break;
            ctx.strokeStyle = cLine;
            ctx.lineWidth = 2;
            ctx.strokeRect(x, TEX_H - 110, w, 50);
            ctx.fillStyle = cText;
            ctx.fillText(tech, x + 16, TEX_H - 76);
            x += w + 14;
          }
        }
        textures[i].needsUpdate = true;
      });
    };
    drawCards();
    document.fonts?.ready.then(() => drawCards()).catch(() => {});

    // ---------- sizing ----------
    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = 40;
      // Frame the middle card (plus margin) at any aspect: wide stages get a
      // closer camera, narrow ones pull back until the card fits the width.
      const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      camera.position.set(0, 0.5, Math.max(6, (CARD_W * 0.62) / halfW));
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // ---------- pointer ----------
    const ndc = new THREE.Vector2(9, 9);
    const parallax = new THREE.Vector2();
    const ray = new THREE.Raycaster();
    let hovered = -1;
    let down: { x: number; y: number } | null = null;
    const pick = () => {
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(cards.map((c) => c.mesh), false)[0];
      return hit ? (hit.object.userData.index as number) : -1;
    };
    const setNdc = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const onMove = (e: PointerEvent) => {
      setNdc(e);
      if (e.pointerType !== "mouse") return;
      if (!reduced) parallax.set(ndc.x, ndc.y);
      hovered = pick();
      canvas.style.cursor = hovered >= 0 ? "pointer" : "";
    };
    const onLeave = () => {
      hovered = -1;
      parallax.set(0, 0);
    };
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 8) return;
      setNdc(e);
      const i = pick();
      if (i < 0) return;
      const slot = cards[i].slot;
      const id = slot.kind === "project" ? `project-${slot.project.id}` : "open-slot";
      document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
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
    let last = performance.now();
    const look = new THREE.Vector3(0, 0, -2);
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const t = reduced ? 0 : now / 1000;
      const k = 1 - Math.exp(-dt * 8);

      group.rotation.y += (Math.sin(t * 0.25) * 0.05 + parallax.x * 0.12 - group.rotation.y) * k;
      group.rotation.x += (-parallax.y * 0.04 - group.rotation.x) * k;

      cards.forEach((card, i) => {
        card.hover += ((i === hovered ? 1 : 0) - card.hover) * k;
        card.mesh.position.y = card.baseY + Math.sin(t * 0.8 + i * 1.3) * 0.05 + card.hover * 0.18;
        card.mesh.scale.setScalar(1 + card.hover * 0.04);
      });

      camera.lookAt(look);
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
  }, [projects, copy]);

  if (noWebgl) return null;

  return (
    <div className="relative">
      <div ref={stageRef} className="h-[300px] w-full sm:h-[420px] lg:h-[460px]">
        <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />
      </div>
      <p aria-hidden="true" className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 font-pixel text-[11px] tracking-widest text-[var(--m-text-muted)] uppercase sm:block">
        {copy.benchHint}
      </p>
    </div>
  );
}
