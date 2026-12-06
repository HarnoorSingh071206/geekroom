"use client";

/**
 * Geek Room — Card Galaxy ("All 9 GTBIT Domains & Culture", three.js)
 *
 * 3D evolution of the Builder Card Packs (CardPacksSection, used here as the
 * no-WebGL fallback). Content: `razorpayPillars` + `cardPacksCopy`.
 *
 * - Scene: all 17 cards are real 3D cards whose faces are drawn on canvas in
 *   the site's pixel font. The four packs rest as face-down decks on a "table"
 *   along the bottom. Floating pixel particles add depth, and the camera
 *   parallaxes with the mouse.
 * - Scroll (420vh section, sticky 100svh stage): each pillar gets a window.
 *   Its deck bursts open; cards arc up, flip face-up and fan into a hand
 *   (desktop) or a spinning 3D carousel (narrow screens). At the end of the
 *   window they fly back into their deck and the next pack opens.
 * - Holographic shader overlay per card (view-angle rainbow + pointer glare).
 * - Hover lifts and tilts a card; click pulls it to the front and the HTML
 *   panel shows its details and real link (Esc or click again to release).
 *   On narrow screens the carousel's front card is described automatically.
 * - Side panel: active pack info, CTA, filter tabs (Creative) and jump tabs.
 *   HUD counts collected cards. An sr-only list exposes every card and link.
 *
 * Reduced motion: cards swap between deck and hand without flights; no idle
 * motion, particles drift, tilt or parallax.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import * as THREE from "three";
import { razorpayPillars, cardPacksCopy } from "@/lib/data/mistralHome";
import { VISUAL_ICON_MAP } from "@/components/sections/PillarCardVisual";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";
import CardPacksSection from "@/components/sections/CardPacksSection";

const P = razorpayPillars.length;
const CARDS = razorpayPillars.flatMap((pillar, k) =>
  pillar.cards.map((card, i) => ({ card, pillar, k, i, n: pillar.cards.length }))
);
const TOTAL = CARDS.length;
const CARD_W = 1.6;
const CARD_H = 2.24;
const TEX_W = 512;
const TEX_H = 716;

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const pad2 = (n: number) => String(n).padStart(2, "0");
const lerp = THREE.MathUtils.lerp;

/** 0 → 1 → 0 presence of pillar k's hand for stage position s (0…P). */
function windowOpen(s: number, k: number) {
  const open = smooth(clamp01((s - k) / 0.3));
  const close = k === P - 1 ? 0 : smooth(clamp01((s - (k + 1) + 0.25) / 0.25));
  return open * (1 - close);
}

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

const HOLO_VERT = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const HOLO_FRAG = /* glsl */ `
  uniform float uTime; uniform float uIntensity; uniform vec2 uPointer;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    float fres = 1.0 - abs(dot(vN, vV));
    float band = vUv.x * 0.9 + vUv.y * 0.5 + fres * 1.6 + uTime * 0.08;
    vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (band + vec3(0.0, 0.33, 0.67)));
    float glare = smoothstep(0.38, 0.0, distance(vUv, uPointer));
    float a = uIntensity * (0.05 + fres * 0.32 + glare * 0.3);
    gl_FragColor = vec4(rainbow * a + vec3(glare * 0.22 * uIntensity), 1.0);
  }
`;

type CardInfo = (typeof CARDS)[number];

export default function CardGalaxySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const deckLabelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const [webglFailed, setWebglFailed] = useState(false);
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [front, setFront] = useState<number | null>(null);
  const [opened, setOpened] = useState<boolean[]>(() => razorpayPillars.map(() => false));
  const [filter, setFilter] = useState<string | null>(null);

  const focusedRef = useRef<number | null>(null);
  const filterRef = useRef<string | null>(null);
  useEffect(() => {
    focusedRef.current = focused;
  }, [focused]);
  useEffect(() => {
    filterRef.current = filter;
  }, [filter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced = prefersReducedMotion();
    let disposed = false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      const id = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(id);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    const lookAt = new THREE.Vector3(0, -0.2, 0);

    // ---------------------------------------------------------------
    // Colours (design tokens → canvas strings / THREE colours)
    // ---------------------------------------------------------------
    const css = (token: string, fallback: string) => resolveCssColor(token)?.getStyle() ?? fallback;
    const cBg = css("var(--m-bg-secondary)", "black");
    const cBgDeep = css("var(--m-bg-primary)", "black");
    const cBgCard = css("var(--m-bg-tertiary)", "black");
    const cLine = css("var(--m-border)", "gray");
    const cLineStrong = css("var(--m-border-strong)", "gray");
    const cText = css("var(--m-text-primary)", "white");
    const cText2 = css("var(--m-text-secondary)", "white");
    const cMuted = css("var(--m-text-muted)", "gray");

    // ---------------------------------------------------------------
    // Cards: front (canvas texture), back (per-pillar texture), holo overlay
    // ---------------------------------------------------------------
    const geomCard = new THREE.PlaneGeometry(CARD_W, CARD_H);
    const frontCanvases: HTMLCanvasElement[] = [];
    const frontTex: THREE.CanvasTexture[] = [];
    const frontMats: THREE.MeshBasicMaterial[] = [];
    const backMats: THREE.MeshBasicMaterial[] = [];
    const holoMats: THREE.ShaderMaterial[] = [];
    const groups: THREE.Group[] = [];
    const pickables: THREE.Mesh[] = [];
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const backTex = razorpayPillars.map(() => {
      const c = document.createElement("canvas");
      c.width = TEX_W;
      c.height = TEX_H;
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = maxAniso;
      return t;
    });

    CARDS.forEach((entry, idx) => {
      const c = document.createElement("canvas");
      c.width = TEX_W;
      c.height = TEX_H;
      frontCanvases.push(c);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      frontTex.push(tex);

      const matF = new THREE.MeshBasicMaterial({ map: tex });
      const matB = new THREE.MeshBasicMaterial({ map: backTex[entry.k] });
      const matH = new THREE.ShaderMaterial({
        vertexShader: HOLO_VERT,
        fragmentShader: HOLO_FRAG,
        uniforms: { uTime: { value: 0 }, uIntensity: { value: 0 }, uPointer: { value: new THREE.Vector2(0.5, 0.2) } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      frontMats.push(matF);
      backMats.push(matB);
      holoMats.push(matH);

      const g = new THREE.Group();
      const frontMesh = new THREE.Mesh(geomCard, matF);
      const backMesh = new THREE.Mesh(geomCard, matB);
      backMesh.rotation.y = Math.PI;
      backMesh.position.z = -0.002;
      const holoMesh = new THREE.Mesh(geomCard, matH);
      holoMesh.position.z = 0.004;
      frontMesh.userData.idx = idx;
      backMesh.userData.idx = idx;
      g.add(frontMesh, backMesh, holoMesh);
      scene.add(g);
      groups.push(g);
      pickables.push(frontMesh, backMesh);
    });

    // Draw faces once fonts are ready (canvas needs the real font loaded)
    const drawFaces = async () => {
      const rs = getComputedStyle(document.documentElement);
      const pixel = rs.getPropertyValue("--font-pixelify-sans").trim() || "monospace";
      const sans = rs.getPropertyValue("--font-geist-sans").trim() || "sans-serif";
      try {
        await Promise.all([document.fonts.load(`40px ${pixel}`), document.fonts.load(`28px ${sans}`)]);
      } catch {
        /* draw with fallbacks */
      }
      if (disposed) return;

      razorpayPillars.forEach((pillar, k) => {
        const c = backTex[k].image as HTMLCanvasElement;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        const accent = css(pillar.accent, cText);
        ctx.fillStyle = cBgCard;
        ctx.fillRect(0, 0, TEX_W, TEX_H);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 8;
        for (let x = -TEX_H; x < TEX_W; x += 28) {
          ctx.beginPath();
          ctx.moveTo(x, TEX_H);
          ctx.lineTo(x + TEX_H, 0);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.lineWidth = 12;
        ctx.strokeRect(6, 6, TEX_W - 12, TEX_H - 12);
        ctx.fillStyle = cBgCard;
        ctx.fillRect(TEX_W / 2 - 130, TEX_H / 2 - 110, 260, 200);
        ctx.strokeRect(TEX_W / 2 - 130, TEX_H / 2 - 110, 260, 200);
        ctx.fillStyle = accent;
        ctx.textAlign = "center";
        ctx.font = `120px ${pixel}`;
        ctx.fillText("GR", TEX_W / 2, TEX_H / 2 + 30);
        ctx.fillStyle = cMuted;
        ctx.font = `24px ${pixel}`;
        ctx.fillText(pillar.shortLabel.toUpperCase(), TEX_W / 2, TEX_H / 2 + 70);
        backTex[k].needsUpdate = true;
      });

      CARDS.forEach(({ card, pillar }, idx) => {
        const ctx = frontCanvases[idx].getContext("2d");
        if (!ctx) return;
        const accent = css(card.accent, cText);
        const meta = VISUAL_ICON_MAP[card.visual];
        ctx.textAlign = "left";
        ctx.fillStyle = cBg;
        ctx.fillRect(0, 0, TEX_W, TEX_H);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 12;
        ctx.strokeRect(6, 6, TEX_W - 12, TEX_H - 12);

        ctx.fillStyle = accent;
        ctx.font = `34px ${pixel}`;
        ctx.fillText(`#${card.tag}`, 34, 66);
        ctx.font = `22px ${pixel}`;
        const type = pillar.shortLabel.toUpperCase();
        const tw = ctx.measureText(type).width;
        ctx.strokeStyle = cLineStrong;
        ctx.lineWidth = 2;
        ctx.strokeRect(TEX_W - 34 - tw - 18, 38, tw + 18, 36);
        ctx.fillStyle = cMuted;
        ctx.fillText(type, TEX_W - 34 - tw - 9, 64);

        // Art window: grid + big code + seeded pixel confetti
        const ax = 30;
        const ay = 92;
        const aw = TEX_W - 60;
        const ah = 250;
        ctx.fillStyle = cBgDeep;
        ctx.fillRect(ax, ay, aw, ah);
        ctx.strokeStyle = cLine;
        ctx.lineWidth = 1;
        for (let x = ax; x <= ax + aw; x += 24) {
          ctx.beginPath();
          ctx.moveTo(x + 0.5, ay);
          ctx.lineTo(x + 0.5, ay + ah);
          ctx.stroke();
        }
        for (let y = ay; y <= ay + ah; y += 24) {
          ctx.beginPath();
          ctx.moveTo(ax, y + 0.5);
          ctx.lineTo(ax + aw, y + 0.5);
          ctx.stroke();
        }
        let seed = [...card.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0;
        const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
        ctx.fillStyle = accent;
        for (let p = 0; p < 26; p++) {
          ctx.globalAlpha = 0.15 + rnd() * 0.35;
          const gx = ax + Math.floor(rnd() * (aw / 24)) * 24;
          const gy = ay + Math.floor(rnd() * (ah / 24)) * 24;
          ctx.fillRect(gx + 2, gy + 2, 20, 20);
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = cLineStrong;
        ctx.lineWidth = 2;
        ctx.strokeRect(ax, ay, aw, ah);
        ctx.fillStyle = accent;
        ctx.textAlign = "center";
        ctx.font = `150px ${pixel}`;
        ctx.fillText(meta.code, TEX_W / 2, ay + ah / 2 + 52);
        ctx.textAlign = "left";

        // Title + description
        ctx.fillStyle = cText;
        ctx.font = `42px ${pixel}`;
        let y = 400;
        wrapLines(ctx, card.title, TEX_W - 68)
          .slice(0, 2)
          .forEach((line) => {
            ctx.fillText(line, 34, y);
            y += 48;
          });
        ctx.fillStyle = cText2;
        ctx.font = `27px ${sans}`;
        y += 6;
        wrapLines(ctx, card.description, TEX_W - 68)
          .slice(0, 3)
          .forEach((line) => {
            ctx.fillText(line, 34, y);
            y += 36;
          });

        // CTA strip
        ctx.strokeStyle = cLine;
        ctx.beginPath();
        ctx.moveTo(34, TEX_H - 84);
        ctx.lineTo(TEX_W - 34, TEX_H - 84);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.font = `26px ${pixel}`;
        ctx.fillText(`${card.primaryCtaLabel} →`, 34, TEX_H - 42);
        frontTex[idx].needsUpdate = true;
      });
    };
    void drawFaces();

    // ---------------------------------------------------------------
    // Pixel particles for depth
    // ---------------------------------------------------------------
    const PARTICLES = 140;
    const geomPart = new THREE.BoxGeometry(0.07, 0.07, 0.07);
    const matPart = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.55 });
    const parts = new THREE.InstancedMesh(geomPart, matPart, PARTICLES);
    const partPos = Array.from({ length: PARTICLES }, () =>
      new THREE.Vector3((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 11, -2 - Math.random() * 8)
    );
    const partSpeed = Array.from({ length: PARTICLES }, () => 0.08 + Math.random() * 0.25);
    const palette = razorpayPillars.flatMap((p) => p.cards.map((c) => resolveCssColor(c.accent) ?? new THREE.Color(1, 1, 1)));
    partPos.forEach((_, i) => parts.setColorAt(i, palette[i % palette.length]));
    parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(parts);

    // ---------------------------------------------------------------
    // Layout, input
    // ---------------------------------------------------------------
    let viewW = 1;
    let viewH = 1;
    let narrow = false;
    let camZ = 12;
    const resize = () => {
      viewW = stage.clientWidth;
      viewH = stage.clientHeight;
      if (!viewW || !viewH) return;
      renderer.setSize(viewW, viewH, false);
      const aspect = viewW / viewH;
      camera.aspect = aspect;
      narrow = aspect < 1.1;
      const t = Math.tan(THREE.MathUtils.degToRad(17.5));
      camZ = narrow ? Math.max(8.5, 2.3 / (t * aspect)) : Math.max(11.6, 5.1 / (t * aspect));
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    let progress = reduced ? 0 : 0;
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

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hoverIdx: number | null = null;
    let hoverUv = new THREE.Vector2(0.5, 0.2);
    let mouseX = 0;
    let mouseY = 0;
    const handVisible = new Array<number>(TOTAL).fill(0);

    const pick = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      if (!hit) return null;
      const idx = hit.object.userData.idx as number;
      if (handVisible[idx] < 0.95) return null;
      if (hit.uv) hoverUv = hit.uv.clone();
      return idx;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (e.pointerType !== "mouse") return;
      const idx = pick(e.clientX, e.clientY);
      if (idx !== hoverIdx) {
        hoverIdx = idx;
        setHovered(idx);
      }
      canvas.style.cursor = idx !== null ? "pointer" : "default";
    };
    const onPointerLeave = () => {
      hoverIdx = null;
      setHovered(null);
    };
    const onClick = (e: MouseEvent) => {
      if (narrow) return;
      const idx = pick(e.clientX, e.clientY);
      setFocused((prev) => (idx === null || prev === idx ? null : idx));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFocused(null);
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("click", onClick);
    window.addEventListener("keydown", onKey);

    // ---------------------------------------------------------------
    // Animation loop
    // ---------------------------------------------------------------
    const dummy = new THREE.Object3D();
    const proj = new THREE.Vector3();
    const tgtPos = new THREE.Vector3();
    const tgtRot = new THREE.Euler();
    const deckP = new THREE.Vector3();
    const handP = new THREE.Vector3();
    const curScale = new Array<number>(TOTAL).fill(0.6);
    let shown = progress;
    let lastActive = -1;
    let lastFront: number | null = -1;
    const openedLocal = razorpayPillars.map(() => false);
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      shown += (progress - shown) * (reduced ? 1 : Math.min(1, dt * 7));
      const s = shown * P * 0.999;
      const activeK = Math.min(P - 1, Math.floor(s));
      const focusIdx = narrow ? null : focusedRef.current;
      const filt = filterRef.current;

      if (activeK !== lastActive) {
        lastActive = activeK;
        setActive(activeK);
        setFocused(null);
        setFilter(null);
      }

      // Camera with gentle mouse parallax
      const px = reduced ? 0 : mouseX * 0.6;
      const py = reduced ? 0 : -mouseY * 0.35;
      camera.position.set(px, 0.6 + py, camZ);
      camera.lookAt(lookAt);

      let frontIdx: number | null = null;
      let frontBest = -Infinity;
      const ease = reduced ? 1 : 1 - Math.exp(-dt * 9);

      CARDS.forEach((entry, idx) => {
        const { k, i, n, card } = entry;
        const g = groups[idx];
        const h = windowOpen(s, k);
        if (h >= 0.99) openedLocal[k] = true;
        let e = smooth(clamp01(h * 1.5 - i * (0.5 / n)));
        if (reduced) e = e > 0.5 ? 1 : 0;
        handVisible[idx] = e;

        // Deck pose (face down, lying on the table)
        const deckX = narrow ? (k - (P - 1) / 2) * 1.05 : (k - (P - 1) / 2) * 2.5;
        deckP.set(deckX, -3.05 + i * 0.035, 0.2);
        const deckScale = narrow ? 0.34 : 0.6;

        // Hand pose
        const c = (n - 1) / 2;
        const d = i - c;
        const hrx = 0;
        let hry = 0;
        let hrz = 0;
        // Bigger hand on desktop; five-card packs slightly smaller so they fit
        const handScale = narrow ? 1 : n > 4 ? 1.14 : 1.3;
        if (narrow) {
          const spin = clamp01((s - k - 0.3) / 0.45);
          const theta = (i / n) * Math.PI * 2 - spin * ((n - 1) / n) * Math.PI * 2;
          const r = 1.75;
          handP.set(Math.sin(theta) * r, 0.25, Math.cos(theta) * r - r);
          hry = theta;
          const facing = Math.cos(theta);
          if (k === activeK && e > 0.95 && facing > frontBest) {
            frontBest = facing;
            frontIdx = idx;
          }
        } else {
          handP.set(d * 1.85 * handScale, 0.55 - d * d * 0.09, -Math.abs(d) * 0.25);
          hry = -d * 0.1;
          hrz = -d * 0.05;
        }
        if (!reduced) handP.y += Math.sin(now * 0.0012 + idx) * 0.04 * e;

        // Blend deck → hand with an arcing flight and a flip
        tgtPos.lerpVectors(deckP, handP, e);
        if (!reduced) tgtPos.y += Math.sin(e * Math.PI) * 1.3;
        tgtRot.set(lerp(-1.3, hrx, e), lerp(Math.PI + (i % 2 ? 0.05 : -0.04), hry, e), lerp(0, hrz, e));
        let scale = lerp(deckScale, handScale, e);

        // Hover / focus overrides (desktop)
        const isHover = hoverIdx === idx && e > 0.95;
        const isFocus = focusIdx === idx;
        if (isFocus) {
          tgtPos.set(0, 0.25, 3.4);
          tgtRot.set(reduced ? 0 : -mouseY * 0.12, reduced ? 0 : mouseX * 0.18, 0);
          scale = 1.12;
        } else if (isHover) {
          tgtPos.z += 0.6;
          tgtPos.y += 0.25;
          tgtRot.set(reduced ? 0 : (hoverUv.y - 0.5) * 0.35, reduced ? 0 : (hoverUv.x - 0.5) * 0.5, 0);
          scale *= 1.06;
        }

        g.position.lerp(tgtPos, ease);
        g.rotation.set(
          lerp(g.rotation.x, tgtRot.x, ease),
          lerp(g.rotation.y, tgtRot.y, ease),
          lerp(g.rotation.z, tgtRot.z, ease)
        );
        curScale[idx] = lerp(curScale[idx], scale, ease);
        g.scale.setScalar(curScale[idx]);
        g.renderOrder = isFocus ? 10 : isHover ? 5 : 0;

        // Dimming (focus, filter tabs) and holo intensity
        const filteredOut = Boolean(
          filt && k === activeK && entry.pillar.filterTabs && filt !== entry.pillar.filterTabs[0] && card.categoryGroup !== filt
        );
        const dim = (focusIdx !== null && !isFocus) || filteredOut ? 0.4 : 1;
        frontMats[idx].color.setScalar(lerp(frontMats[idx].color.r, dim, ease));
        backMats[idx].color.setScalar(frontMats[idx].color.r);
        const holo = holoMats[idx];
        holo.uniforms.uTime.value = now / 1000;
        const targetI = e < 0.95 ? 0.15 : isFocus || isHover ? 1 : 0.35;
        holo.uniforms.uIntensity.value = lerp(holo.uniforms.uIntensity.value, reduced ? Math.min(targetI, 0.35) : targetI, ease) * dim;
        if (isHover) holo.uniforms.uPointer.value.copy(hoverUv);
      });

      if (narrow && frontIdx !== lastFront) {
        lastFront = frontIdx;
        setFront(frontIdx);
      }
      setOpened((prev) => (prev.every((v, k) => v === openedLocal[k]) ? prev : [...openedLocal]));

      // Particles drift upward and wrap
      partPos.forEach((p, i) => {
        if (!reduced) {
          p.y += partSpeed[i] * dt;
          if (p.y > 5.5) p.y = -5.5;
        }
        dummy.position.copy(p);
        dummy.rotation.set(now * 0.0004 * partSpeed[i] * 10, now * 0.0003, 0);
        dummy.updateMatrix();
        parts.setMatrixAt(i, dummy.matrix);
      });
      parts.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      // Deck labels under each pack
      deckLabelRefs.current.forEach((el, k) => {
        if (!el) return;
        const deckX = narrow ? (k - (P - 1) / 2) * 1.05 : (k - (P - 1) / 2) * 2.5;
        proj.set(deckX, -2.55, 0.2).project(camera);
        el.style.transform = `translate3d(${(((proj.x + 1) / 2) * viewW).toFixed(1)}px, ${(((1 - proj.y) / 2) * viewH).toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.dataset.active = String(k === activeK);
      });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onClick);
      geomCard.dispose();
      geomPart.dispose();
      matPart.dispose();
      parts.dispose();
      [...frontTex, ...backTex].forEach((t) => t.dispose());
      [...frontMats, ...backMats, ...holoMats].forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  if (webglFailed) return <CardPacksSection />;

  const pillar = razorpayPillars[active];
  const detailIdx = focused ?? hovered ?? front;
  const detail: CardInfo | null = detailIdx !== null ? CARDS[detailIdx] : null;
  const collected = razorpayPillars.reduce((sum, p, k) => sum + (opened[k] ? p.cards.length : 0), 0);
  const fullSet = collected >= TOTAL;

  const jumpTo = (k: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + ((k + 0.5) / P) * travel, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <section ref={sectionRef} aria-labelledby="card-galaxy-heading" className="relative z-10 h-[420vh] px-3 sm:px-6">
      <div className="gr-pcb sticky top-0 mx-auto flex h-[100svh] w-full max-w-7xl flex-col border-x border-white/60 pt-20 pb-20 sm:pb-24">
        {/* Header */}
        <div className="px-4 pt-4 sm:px-8 lg:px-10">
          <p className="font-pixel text-[11px] tracking-wider text-[var(--m-red)] uppercase sm:text-xs">{cardPacksCopy.kicker}</p>
          <h2
            id="card-galaxy-heading"
            className="mt-2 max-w-4xl font-pixel text-[clamp(1.35rem,2.6vw,2.4rem)] leading-tight text-white"
          >
            {cardPacksCopy.headingLead} <span className="text-[var(--m-teal-bright)]">{cardPacksCopy.headingAccent}</span>{" "}
            {cardPacksCopy.headingTail}
          </h2>
        </div>

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          {/* Active pack panel */}
          <aside
            className="flex shrink-0 flex-col gap-2 px-4 pt-3 sm:px-8 lg:w-80 lg:gap-3 lg:py-6 lg:pr-0 lg:pl-10"
            aria-label="Current card pack"
          >
            <div className="flex items-center gap-3">
              <span className="font-pixel text-2xl leading-none lg:text-4xl" style={{ color: pillar.accent }}>
                {pillar.index}
              </span>
              <h3 className="font-pixel text-lg leading-tight text-white lg:text-2xl">{pillar.heading}</h3>
              {pillar.badge && (
                <span className="ml-auto border border-[var(--m-border-strong)] px-1.5 py-0.5 font-pixel text-[10px] text-[var(--m-text-secondary)] uppercase lg:ml-0">
                  {pillar.badge}
                </span>
              )}
            </div>
            <p className="hidden text-sm leading-relaxed text-[var(--m-text-muted)] sm:block">{pillar.subtitle}</p>

            {pillar.filterTabs && (
              <div role="group" aria-label={`Filter ${pillar.heading} cards`} className="flex flex-wrap gap-1.5">
                {pillar.filterTabs.map((tab) => {
                  const on = (filter ?? pillar.filterTabs?.[0]) === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFilter(tab)}
                      className="cursor-pointer border px-2 py-1 font-pixel text-[10px] transition-colors"
                      style={{
                        borderColor: on ? pillar.accent : "var(--m-border-strong)",
                        backgroundColor: on ? pillar.accent : "transparent",
                        color: on ? "var(--m-bg-primary)" : "var(--m-text-muted)",
                      }}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            )}

            <Link
              href={pillar.ctaHref}
              className="inline-flex items-center gap-1.5 self-start font-pixel text-xs text-white transition-colors hover:text-[var(--m-teal-bright)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
            >
              {pillar.ctaLabel}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>

            <div className="mt-1 lg:mt-auto">
              <p className="hidden font-pixel text-[10px] text-[var(--m-text-muted)] lg:block">{cardPacksCopy.jumpLabel}</p>
              <nav aria-label="Jump to a card pack" className="no-scrollbar mt-1.5 flex gap-1.5 overflow-x-auto lg:flex-col">
                {razorpayPillars.map((p, k) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => jumpTo(k)}
                    aria-current={k === active ? "step" : undefined}
                    className="flex min-h-9 shrink-0 cursor-pointer items-center gap-2 border px-2.5 py-1.5 text-left font-pixel text-[11px] whitespace-nowrap text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
                    style={{
                      borderColor: k === active ? p.accent : "var(--m-border-strong)",
                      backgroundColor: k === active ? "var(--m-bg-tertiary)" : "transparent",
                    }}
                  >
                    <span aria-hidden="true" className="size-2 shrink-0" style={{ backgroundColor: p.accent }} />
                    {p.navLabel}
                    {opened[k] && <span className="ml-auto pl-2 text-[var(--m-text-muted)]">✓</span>}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* 3D stage */}
          <div ref={stageRef} className="relative min-h-0 flex-1 overflow-hidden">
            <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />

            <span
              aria-live="polite"
              className="pointer-events-none absolute top-2 right-3 border bg-[var(--m-bg-secondary)]/85 px-2 py-1 font-pixel text-[10px] tracking-widest sm:right-5 sm:text-[11px]"
              style={{
                borderColor: fullSet ? "var(--m-teal-bright)" : "var(--m-border-strong)",
                color: fullSet ? "var(--m-teal-bright)" : "var(--m-text-muted)",
              }}
            >
              {fullSet ? `FULL SET · ${TOTAL}/${TOTAL}` : `COLLECTED ${pad2(collected)}/${TOTAL}`}
            </span>

            {razorpayPillars.map((p, k) => (
              <span
                key={p.id}
                ref={(el) => {
                  deckLabelRefs.current[k] = el;
                }}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 font-pixel text-[9px] tracking-widest whitespace-nowrap text-[var(--m-text-muted)] uppercase data-[active=true]:text-white sm:text-[10px]"
              >
                {p.shortLabel}
              </span>
            ))}

            {/* Card detail (hover / focus / carousel front) */}
            {detail && (
              <div className="absolute inset-x-3 top-10 mx-auto max-w-sm border bg-[var(--m-bg-secondary)]/90 p-3 backdrop-blur-sm sm:top-12 lg:top-auto lg:bottom-3"
                style={{ borderColor: detail.card.accent }}
              >
                <div className="flex items-center justify-between font-pixel text-[10px]">
                  <span style={{ color: detail.card.accent }}>#{detail.card.tag}</span>
                  <span className="text-[var(--m-text-muted)] uppercase">{detail.pillar.shortLabel}</span>
                </div>
                <p className="mt-1 font-pixel text-base text-white">{detail.card.title}</p>
                <p className="mt-0.5 text-xs leading-snug text-[var(--m-text-secondary)]">{detail.card.description}</p>
                <Link
                  href={detail.card.primaryCtaHref}
                  className="mt-2 inline-flex items-center gap-1.5 font-pixel text-xs text-white hover:text-[var(--m-teal-bright)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
                >
                  {detail.card.primaryCtaLabel}
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Accessible / crawlable content mirror */}
      <div className="sr-only">
        {razorpayPillars.map((p) => (
          <div key={p.id}>
            <h3>{p.heading}</h3>
            <p>{p.subtitle}</p>
            <Link href={p.ctaHref}>{p.ctaLabel}</Link>
            <ul>
              {p.cards.map((c) => (
                <li key={c.id}>
                  <h4>{c.title}</h4>
                  <p>{c.description}</p>
                  <Link href={c.primaryCtaHref}>{c.primaryCtaLabel}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
