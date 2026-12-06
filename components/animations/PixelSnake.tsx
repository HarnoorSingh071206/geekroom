"use client";

/**
 * Geek Room — Pixel Snake (global scroll-driven three.js strip)
 *
 * A voxel snake slithers along the bottom edge of the viewport as the visitor
 * scrolls, standing in for the old dribbling mascot without the football.
 *
 * Behaviour:
 * 1. Scroll travel: page progress (top → bottom) moves the head left → right.
 *    Scrolling up moves it back and the body follows its own trail, so it
 *    turns around like a real snake. A sine wiggle on the ground plane gives
 *    the slither.
 * 2. Domain food: one pixel per domain (lib/data/domains.ts, in their colours)
 *    sits along the path. When the head passes one, it is eaten and the snake
 *    grows segments in that domain's colour. Scrolling back "un-eats" them, so
 *    the snake's length always mirrors page progress.
 * 3. Finale: at the bottom of a scrollable page the body peels off head-first
 *    and curls into the pixel letters "GR" (lib/data/pixelFont.ts), and the
 *    head turns to face the visitor. Scrolling up uncurls it.
 * 4. Idle: when scrolling stops the snake flicks its tongue.
 *
 * Decorative only (aria-hidden, pointer-events: none). The right end of the
 * strip is kept clear for the PixelCore widget.
 * Hidden on routes listed in `mascotRoutes` (lib/data/config.ts), where the
 * football mascot (ChinkuRobot) owns the bottom edge instead (2026-12-06).
 * Reduced motion: no wiggle, bobbing, tongue or hop; position, growth and the
 * finale snap straight to their scroll-driven state.
 */

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { mascotRoutes } from "@/lib/data/config";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { allDomains } from "@/lib/data/domains";
import { GLYPHS, GLYPH_ROWS } from "@/lib/data/pixelFont";
import { resolveCssColor } from "@/lib/utils/cssColor";

const VIEW_H = 3;               // world units visible vertically in the strip
const CELL = 0.3;               // spacing between body segments / glyph cells
const VOXEL = 0.27;             // cube size
const BASE_SEGMENTS = 6;
const SEGMENTS_PER_FOOD = 3;
const HISTORY_STEP = 0.05;      // min head movement before a trail point is recorded
const FINALE_ON = 0.985;
const FINALE_OFF = 0.95;
const FINALE_TEXT = "GR";

/** Glyph cells for the finale, standing upright, sorted right → left (head side first). */
function buildFinaleCells(text: string) {
  const glyphs = [...text].map((ch) => GLYPHS[ch] ?? GLYPHS[" "]);
  const width = glyphs.reduce((w, g, i) => w + g[0].length + (i > 0 ? 1 : 0), 0);
  const cells: THREE.Vector3[] = [];
  let x0 = 0;
  glyphs.forEach((glyph) => {
    glyph.forEach((row, r) => {
      [...row].forEach((px, c) => {
        if (px !== "#") return;
        cells.push(
          new THREE.Vector3(
            (x0 + c - (width - 1) / 2) * CELL,
            VOXEL / 2 + (GLYPH_ROWS - 1 - r) * CELL,
            0
          )
        );
      });
    });
    x0 += glyph[0].length + 1;
  });
  cells.sort((a, b) => b.x - a.x || b.y - a.y);
  return { cells, width: width * CELL };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** Skips the strip on mascot routes; remounts it fresh when leaving them. */
export default function PixelSnake() {
  const pathname = usePathname();
  if (mascotRoutes.includes(pathname)) return null;
  return <PixelSnakeStrip />;
}

function PixelSnakeStrip() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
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
    // Slightly tilted orthographic camera: the ground plane is visible so the
    // slither reads in 3D, with no perspective distortion across the strip.
    const camera = new THREE.OrthographicCamera(-1, 1, VIEW_H / 2, -VIEW_H / 2, 0.1, 100);
    camera.position.set(0, 4, 10);
    camera.lookAt(0, 0.9, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(3, 8, 6);
    scene.add(keyLight);

    // Colours from design tokens (no hardcoded palette)
    const neutral = new THREE.Color(1, 1, 1);
    const cHead = resolveCssColor("var(--m-teal-bright)") ?? neutral;
    const cBody = resolveCssColor("var(--color-gr-accent)") ?? cHead;
    const cEye = resolveCssColor("var(--m-text-primary)") ?? neutral;
    const cPupil = resolveCssColor("var(--m-bg-primary)") ?? new THREE.Color(0, 0, 0);
    const cTongue = resolveCssColor("var(--m-red)") ?? cHead;
    const foodColors = allDomains.map((d) => resolveCssColor(d.color) ?? cBody);
    const FOOD_N = foodColors.length;
    const MAX_SEG = BASE_SEGMENTS + FOOD_N * SEGMENTS_PER_FOOD;

    // ---------------------------------------------------------------
    // Meshes
    // ---------------------------------------------------------------
    const geomCube = new THREE.BoxGeometry(VOXEL, VOXEL, VOXEL);
    const matVoxel = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.05 });

    const body = new THREE.InstancedMesh(geomCube, matVoxel, MAX_SEG);
    body.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    body.frustumCulled = false;
    scene.add(body);

    const food = new THREE.InstancedMesh(geomCube, matVoxel, FOOD_N);
    food.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    food.frustumCulled = false;
    foodColors.forEach((c, k) => food.setColorAt(k, c));
    scene.add(food);

    const segColor = new THREE.Color();
    for (let j = 0; j < MAX_SEG; j++) {
      const base = j < BASE_SEGMENTS ? cBody : foodColors[Math.floor((j - BASE_SEGMENTS) / SEGMENTS_PER_FOOD)];
      // Checker shading so the body reads as discrete pixels
      body.setColorAt(j, segColor.copy(base).multiplyScalar(j % 2 ? 0.82 : 1));
    }
    if (body.instanceColor) body.instanceColor.needsUpdate = true;
    if (food.instanceColor) food.instanceColor.needsUpdate = true;

    // Head (forward = local +x)
    const head = new THREE.Group();
    scene.add(head);
    const geomHead = new THREE.BoxGeometry(0.36, 0.32, 0.34);
    const matHead = new THREE.MeshStandardMaterial({ color: cHead, roughness: 0.35 });
    const headMesh = new THREE.Mesh(geomHead, matHead);
    headMesh.position.y = 0.16;
    head.add(headMesh);

    const geomEye = new THREE.BoxGeometry(0.04, 0.09, 0.08);
    const geomPupil = new THREE.BoxGeometry(0.02, 0.05, 0.05);
    const matEye = new THREE.MeshBasicMaterial({ color: cEye });
    const matPupil = new THREE.MeshBasicMaterial({ color: cPupil });
    for (const z of [-0.09, 0.09]) {
      const eye = new THREE.Mesh(geomEye, matEye);
      eye.position.set(0.18, 0.24, z);
      head.add(eye);
      const pupil = new THREE.Mesh(geomPupil, matPupil);
      pupil.position.set(0.2, 0.235, z);
      head.add(pupil);
    }

    const geomTongue = new THREE.BoxGeometry(0.16, 0.02, 0.04);
    geomTongue.translate(0.08, 0, 0); // scale from the mouth outward
    const matTongue = new THREE.MeshBasicMaterial({ color: cTongue });
    const tongue = new THREE.Mesh(geomTongue, matTongue);
    tongue.position.set(0.18, 0.09, 0);
    tongue.scale.x = 0.001;
    head.add(tongue);

    const { cells: finaleCells, width: finaleWidth } = buildFinaleCells(FINALE_TEXT);

    // ---------------------------------------------------------------
    // Layout & input
    // ---------------------------------------------------------------
    let minX = -5;
    let maxX = 5;
    const foodX = new Float32Array(FOOD_N);

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      const viewW = VIEW_H * (w / h);
      camera.left = -viewW / 2;
      camera.right = viewW / 2;
      camera.updateProjectionMatrix();

      const worldPerPx = VIEW_H / h;
      const reservePx = w < 640 ? 104 : 150; // keep clear of PixelCore (bottom-right)
      minX = -viewW / 2 + 0.5 + BASE_SEGMENTS * CELL;
      maxX = Math.max(minX + 2, viewW / 2 - reservePx * worldPerPx);
      const span = maxX - minX - 1.4;
      for (let k = 0; k < FOOD_N; k++) foodX[k] = minX + 0.9 + ((k + 0.5) / FOOD_N) * span;
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    let progress = 0;
    let pageScrollable = false;
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress = max > 0 ? clamp01(window.scrollY / max) : 0;
      pageScrollable = max > window.innerHeight * 0.5;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    // ---------------------------------------------------------------
    // Trail history (head-first polyline the body follows)
    // ---------------------------------------------------------------
    let headX = minX + progress * (maxX - minX);
    let headZ = 0;
    let travel = 0;
    let yaw = 0;
    const MAX_HISTORY = Math.ceil(((MAX_SEG + 2) * CELL) / HISTORY_STEP) + 20;
    const history: THREE.Vector3[] = Array.from(
      { length: MAX_HISTORY },
      (_, i) => new THREE.Vector3(headX - i * HISTORY_STEP, 0, 0)
    );

    const segPos = Array.from({ length: MAX_SEG }, () => new THREE.Vector3());
    const foodScale = new Float32Array(FOOD_N).fill(1);
    const pathHead = new THREE.Vector3();
    const cellWorld = new THREE.Vector3();
    const finalPos = new THREE.Vector3();
    const dummy = new THREE.Object3D();
    let segLen = BASE_SEGMENTS;
    let finale = false;
    let finaleBlend = 0;
    let lastMove = 0;
    let last = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      // Finale state (hysteresis)
      if (!finale && pageScrollable && progress >= FINALE_ON) finale = true;
      else if (finale && (progress < FINALE_OFF || !pageScrollable)) finale = false;
      const fTarget = finale ? 1 : 0;
      finaleBlend = reduced ? fTarget : finaleBlend + (fTarget - finaleBlend) * Math.min(1, dt * 2.2);
      if (Math.abs(fTarget - finaleBlend) < 0.001) finaleBlend = fTarget;

      // Head travel along the strip
      const targetX = minX + progress * (maxX - minX);
      const prevX = headX;
      const prevZ = headZ;
      headX = reduced ? targetX : headX + (targetX - headX) * Math.min(1, dt * 5);
      const stepX = headX - prevX;
      travel += Math.abs(stepX);
      headZ = reduced ? 0 : Math.sin(travel * 2.4) * 0.3;
      const moving = Math.abs(stepX) > 0.0008;
      if (moving) lastMove = now;

      pathHead.set(headX, 0, headZ);
      if (pathHead.distanceTo(history[0]) >= HISTORY_STEP) {
        const recycled = history.pop()!;
        recycled.copy(pathHead);
        history.unshift(recycled);
      }

      // Food: eaten once the head passes it (re-appears when scrolling back)
      let eaten = 0;
      for (let k = 0; k < FOOD_N; k++) {
        const isEaten = headX >= foodX[k] - 0.05;
        if (isEaten) eaten++;
        const sTarget = isEaten ? 0 : 1;
        foodScale[k] = reduced ? sTarget : foodScale[k] + (sTarget - foodScale[k]) * Math.min(1, dt * 10);
        const bob = reduced ? 0 : Math.sin(now * 0.003 + k) * 0.05;
        dummy.position.set(foodX[k], VOXEL / 2 + 0.06 + bob, 0);
        dummy.rotation.set(0, reduced ? 0.6 : now * 0.0015 + k, 0);
        dummy.scale.setScalar(Math.max(0.0001, foodScale[k] * (1 - finaleBlend)));
        dummy.updateMatrix();
        food.setMatrixAt(k, dummy.matrix);
      }
      food.instanceMatrix.needsUpdate = true;

      // Length grows with what has been eaten
      const lenTarget = BASE_SEGMENTS + eaten * SEGMENTS_PER_FOOD;
      segLen = reduced ? lenTarget : segLen + (lenTarget - segLen) * Math.min(1, dt * 6);
      const count = Math.min(MAX_SEG, Math.ceil(segLen - 0.001));
      const frac = segLen - Math.floor(segLen) || 1;

      // Place segments along the trail at fixed arc distances behind the head
      let seg = 0;
      let acc = 0;
      let want = CELL;
      for (let h = 0; h < history.length - 1 && seg < count; h++) {
        const a = history[h];
        const b = history[h + 1];
        const len = a.distanceTo(b);
        while (seg < count && acc + len >= want) {
          segPos[seg].lerpVectors(a, b, len > 0 ? (want - acc) / len : 0);
          seg++;
          want += CELL;
        }
        acc += len;
      }
      for (; seg < count; seg++) segPos[seg].copy(history[history.length - 1]);

      // Finale layout: "GR" stands just left of where the head finishes
      const grCenterX = maxX - finaleWidth / 2 - 0.45;

      for (let j = 0; j < MAX_SEG; j++) {
        if (j >= count) {
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          body.setMatrixAt(j, dummy.matrix);
          continue;
        }
        const p = segPos[j];
        const prev = j === 0 ? pathHead : segPos[j - 1];
        const segYaw = Math.atan2(-(prev.z - p.z), prev.x - p.x);

        // Head-first stagger so the body peels off into the letters
        const b = smooth(clamp01(finaleBlend * 1.5 - (j / count) * 0.5));
        const cell = finaleCells[Math.min(finaleCells.length - 1, Math.floor((j * finaleCells.length) / count))];
        cellWorld.set(grCenterX + cell.x, cell.y, cell.z);

        dummy.position.set(p.x, VOXEL / 2, p.z).lerp(cellWorld, b);
        if (!reduced) dummy.position.y += Math.sin(b * Math.PI) * 0.4;
        dummy.rotation.set(0, segYaw * (1 - b), 0);
        const taper = 1 - (j / MAX_SEG) * 0.25;
        const s = (taper + (1 - taper) * b) * (j === count - 1 ? frac : 1);
        dummy.scale.setScalar(Math.max(0.0001, s));
        dummy.updateMatrix();
        body.setMatrixAt(j, dummy.matrix);
      }
      body.instanceMatrix.needsUpdate = true;

      // Head: faces direction of travel, turns to the visitor in the finale
      const moveDz = headZ - prevZ;
      if (moving) {
        const targetYaw = Math.atan2(-moveDz, stepX);
        yaw += wrapAngle(targetYaw - yaw) * Math.min(1, dt * 10);
      }
      const fb = smooth(finaleBlend);
      const faceYaw = yaw + wrapAngle(-Math.PI / 2 - yaw) * fb;
      head.rotation.set(0, reduced && finale ? -Math.PI / 2 : faceYaw, 0);
      finalPos.set(maxX, 0, 0);
      head.position.set(headX, 0, headZ).lerp(finalPos, fb);
      if (!reduced) head.position.y = Math.abs(Math.sin(travel * 2.4)) * 0.03;

      // Idle tongue flick
      const idle = now - lastMove > 600;
      const flick = !reduced && idle && now % 2600 < 260;
      tongue.scale.x = flick ? 1 : 0.001;

      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      geomCube.dispose();
      matVoxel.dispose();
      body.dispose();
      food.dispose();
      geomHead.dispose();
      matHead.dispose();
      geomEye.dispose();
      geomPupil.dispose();
      matEye.dispose();
      matPupil.dispose();
      geomTongue.dispose();
      matTongue.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 h-16 sm:h-[90px]"
    >
      <canvas ref={canvasRef} className="block size-full" />
    </div>
  );
}
