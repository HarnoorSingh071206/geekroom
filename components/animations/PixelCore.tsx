"use client";

/**
 * Geek Room — Pixel Core (global scroll-driven voxel companion)
 *
 * A small three.js cluster of voxel cubes floating in the bottom-right corner.
 * It is built from the same 5×7 pixel font as the hero wordmark
 * (lib/data/pixelFont.ts) and extruded two cubes deep.
 *
 * Behaviour:
 * 1. Scroll morph: page progress (top → bottom) rebuilds the core through the
 *    stages in lib/data/pixelCore.ts (`>_` → `</>` → `{}` → `GR`). Each shape
 *    holds for a while, then its voxels scatter outward, tumble, and reassemble
 *    into the next shape while the colour blends to the next design token.
 * 2. Scroll spin: scroll velocity spins the core; it settles back facing front.
 * 3. Cursor tilt: on desktop (mouse pointers only) the core leans toward the cursor.
 * 4. Click / Enter / Space: the core bursts apart and rebuilds itself.
 * 5. Pixel caption under the core shows the current stage label and scroll %.
 *
 * Reduced motion: no sway, spin, scatter or burst. Shapes swap instantly at
 * the midpoint between stages and the caption still tracks progress.
 * If WebGL is unavailable the whole widget hides itself.
 *
 * Hidden on `mascotRoutes` (lib/data/config.ts): the football mascot's
 * end-of-page goal lands in this bottom-right corner (2026-12-06).
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { mascotRoutes } from "@/lib/data/config";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { GLYPHS, GLYPH_ROWS } from "@/lib/data/pixelFont";
import { pixelCoreStages } from "@/lib/data/pixelCore";
import { resolveCssColor } from "@/lib/utils/cssColor";

const DEPTH_LAYERS = 2;
const BURST_SECONDS = 1.2;

/** Converts glyph text into centred voxel positions (1 unit per cell). */
function buildStageTargets(text: string): THREE.Vector3[] {
  const glyphs = [...text].map((ch) => GLYPHS[ch] ?? GLYPHS[" "]);
  const width = glyphs.reduce((w, g, i) => w + g[0].length + (i > 0 ? 1 : 0), 0);
  const points: THREE.Vector3[] = [];
  let x0 = 0;
  glyphs.forEach((glyph) => {
    glyph.forEach((row, r) => {
      [...row].forEach((px, c) => {
        if (px !== "#") return;
        for (let d = 0; d < DEPTH_LAYERS; d++) {
          points.push(
            new THREE.Vector3(
              x0 + c - (width - 1) / 2,
              (GLYPH_ROWS - 1) / 2 - r,
              d - (DEPTH_LAYERS - 1) / 2
            )
          );
        }
      });
    });
    x0 += glyph[0].length + 1;
  });
  // Left→right ordering makes voxels sweep between shapes instead of criss-crossing
  points.sort((a, b) => a.x - b.x || b.y - a.y || a.z - b.z);
  return points;
}

/** Skips the widget on mascot routes; remounts it fresh when leaving them. */
export default function PixelCore() {
  const pathname = usePathname();
  if (mascotRoutes.includes(pathname)) return null;
  return <PixelCoreWidget />;
}

function PixelCoreWidget() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const burstRef = useRef(-1); // seconds since the last click burst; -1 = idle

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || pixelCoreStages.length === 0) return;
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      if (wrapRef.current) wrapRef.current.style.display = "none";
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 1, 200);
    camera.position.set(0, 0, 40);

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(6, 10, 14);
    scene.add(keyLight);

    // ---------------------------------------------------------------
    // Stages → voxel targets. Every stage is mapped onto the same N
    // voxels; smaller shapes reuse targets spread evenly across them.
    // ---------------------------------------------------------------
    const stages = pixelCoreStages.map((stage) => ({
      targets: buildStageTargets(stage.glyphs),
      color: resolveCssColor(stage.color) ?? new THREE.Color(),
      label: stage.label,
    }));
    const S = stages.length;
    const N = Math.max(...stages.map((s) => s.targets.length));
    const stageTarget = (k: number, i: number) => {
      const t = stages[k].targets;
      return t[Math.floor((i * t.length) / N)];
    };

    const geom = new THREE.BoxGeometry(0.9, 0.9, 0.9);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1 });
    const mesh = new THREE.InstancedMesh(geom, mat, N);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    // Per-voxel shade so the cluster reads as individual pixels, not a flat blob
    const shade = new THREE.Color();
    for (let i = 0; i < N; i++) {
      shade.setScalar(0.72 + (((i * 37) % 29) / 29) * 0.28);
      mesh.setColorAt(i, shade);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    const randomUnit = () =>
      new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    const scatterDir = Array.from({ length: N }, () =>
      randomUnit().multiplyScalar(0.6 + Math.random() * 0.8)
    );
    const spinAxis = Array.from({ length: N }, () => randomUnit().multiplyScalar(Math.PI));

    // ---------------------------------------------------------------
    // Sizing, scroll and pointer input
    // ---------------------------------------------------------------
    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    let progress = 0;
    let lastScrollY = window.scrollY;
    let spin = 0;
    let spinVel = 0;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      if (!reduced) spinVel += Math.max(-1, Math.min(1, delta / 400)) * 2.2;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    let aimX = 0;
    let aimY = 0;
    let tiltX = 0;
    let tiltY = 0;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      aimY = (e.clientX / window.innerWidth - 0.5) * 0.8;
      aimX = (e.clientY / window.innerHeight - 0.5) * 0.5;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    // ---------------------------------------------------------------
    // Animation loop
    // ---------------------------------------------------------------
    const dummy = new THREE.Object3D();
    const pos = new THREE.Vector3();
    const curColor = stages[0].color.clone();
    const blendColor = new THREE.Color();
    let shown = progress;
    let lastLabel = "";
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      shown += (progress - shown) * (reduced ? 1 : Math.min(1, dt * 6));
      const sPos = shown * (S - 1);
      const k = S > 1 ? Math.min(S - 2, Math.floor(sPos)) : 0;
      const k2 = Math.min(S - 1, k + 1);

      // Hold each shape for the outer quarter of a segment, morph in the middle half
      let m = Math.min(1, Math.max(0, (sPos - k - 0.25) / 0.5));
      if (reduced) m = m < 0.5 ? 0 : 1;
      const ease = m * m * (3 - 2 * m);
      const scatter = reduced ? 0 : Math.sin(m * Math.PI);

      let burst = 0;
      if (burstRef.current >= 0) {
        if (reduced) {
          burstRef.current = -1;
        } else {
          burstRef.current += dt;
          const b = burstRef.current / BURST_SECONDS;
          if (b >= 1) burstRef.current = -1;
          else burst = Math.sin(b * Math.PI) * (1 - b * 0.3);
        }
      }

      const spread = scatter * 3.2 + burst * 7;
      for (let i = 0; i < N; i++) {
        pos.lerpVectors(stageTarget(k, i), stageTarget(k2, i), ease);
        pos.addScaledVector(scatterDir[i], spread);
        dummy.position.copy(pos);
        const r = spread * 0.35;
        dummy.rotation.set(spinAxis[i].x * r, spinAxis[i].y * r, spinAxis[i].z * r);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;

      blendColor.copy(stages[k].color).lerp(stages[k2].color, ease);
      if (reduced) curColor.copy(blendColor);
      else curColor.lerp(blendColor, Math.min(1, dt * 8));
      mat.color.copy(curColor);
      mat.emissive.copy(curColor).multiplyScalar(0.18);

      if (!reduced) {
        // Scroll-velocity spin that settles back to facing front
        spin += spinVel * dt;
        spinVel *= Math.exp(-2.5 * dt);
        if (Math.abs(spinVel) < 0.6) {
          const home = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
          spin += (home - spin) * Math.min(1, dt * 3);
        }
        tiltX += (aimX - tiltX) * Math.min(1, dt * 4);
        tiltY += (aimY - tiltY) * Math.min(1, dt * 4);
        group.rotation.set(
          tiltX + Math.sin(now * 0.0007) * 0.08,
          spin + tiltY + Math.sin(now * 0.0005) * 0.35,
          0
        );
        group.position.y = Math.sin(now * 0.0012) * 0.4;
      }

      const stageIdx = Math.min(S - 1, Math.max(0, Math.round(sPos)));
      const label = `${stages[stageIdx].label} ${String(Math.round(shown * 100)).padStart(3, "0")}%`;
      if (label !== lastLabel && labelRef.current) {
        labelRef.current.textContent = label;
        lastLabel = label;
      }

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      geom.dispose();
      mat.dispose();
      mesh.dispose();
      renderer.dispose();
    };
  }, []);

  const handleBurst = () => {
    if (burstRef.current < 0) burstRef.current = 0;
  };

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 sm:right-6 sm:bottom-6"
    >
      <button
        type="button"
        onClick={handleBurst}
        aria-label="Geek Room pixel core. It rebuilds itself as you scroll. Activate to scatter and rebuild it."
        className="group pointer-events-auto flex cursor-pointer flex-col items-center gap-1 p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)]"
      >
        <canvas ref={canvasRef} aria-hidden="true" className="block size-[76px] sm:size-[112px]" />
        <span
          ref={labelRef}
          aria-hidden="true"
          className="whitespace-nowrap border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)]/85 px-1.5 py-1 font-pixel text-[10px] leading-none tracking-wider text-[var(--m-text-muted)] backdrop-blur-sm transition-colors group-hover:text-[var(--m-text-primary)] sm:text-[11px]"
        >
          {`${pixelCoreStages[0]?.label ?? ""} 000%`}
        </span>
      </button>
    </div>
  );
}
