"use client";

/**
 * Geek Room — Skill City ("Every skill connects when you build together")
 *
 * A scroll-built 3D pixel city (three.js), replacing the Skill Circuit board
 * (SkillCircuitSection, kept on disk):
 *
 * - Each of the 11 skills (`stringNodes`, lib/data/mistralHome.ts) is a voxel
 *   skyscraper in its accent colour, arranged in a ring around a central GR
 *   tower topped with a pixel "GR" sign (lib/data/pixelFont.ts).
 * - Scroll builds it: the section is 240vh with a sticky 100svh stage. As it
 *   scrolls, floors drop in and stack building by building while the
 *   orthographic camera slowly orbits. When a building completes, its window
 *   bands light up and a pixel sky-bridge grows to the GR tower, with a
 *   light pulse running along it. (Ring bridges between neighbours were
 *   removed in the "clean" pass: one spoke per skill reads more clearly.)
 * - Tap or click a building, or its chip in the legend under the city, to
 *   highlight it and its link; everything else dims and an aria-live readout
 *   names the connection. Hovering a legend chip previews the building.
 * - Only the focused building gets a floating label (projected from 3D each
 *   frame); the legend row is the keyboard / screen-reader way in.
 *
 * Reduced motion: the city renders fully built with no orbit, drop-ins or
 * pulses. Without WebGL a plain list of the skills is shown instead.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { stringNodes, skillCityCopy } from "@/lib/data/mistralHome";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { GLYPHS, GLYPH_ROWS } from "@/lib/data/pixelFont";
import { resolveCssColor } from "@/lib/utils/cssColor";

const FLOOR_H = 0.42;
const HEIGHTS = [4, 6, 3, 5, 7, 4, 5, 3, 6, 4, 5];
const TOWER_FLOORS = 10;
const TOWER_W = 1.5;
const RING_RX = 4.4;
const RING_RZ = 3.3;
const BRIDGE_STEP = 0.24;
const SIGN_CELL = 0.14;

const FALLBACK_ACCENTS = ["var(--m-teal-bright)", "var(--m-yellow)", "var(--m-orange)"];
const accentToken = (i: number) => stringNodes[i]?.accent ?? FALLBACK_ACCENTS[i % 3];

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);
const pad2 = (n: number) => String(n).padStart(2, "0");

const N = stringNodes.length;
/** Ring layout (snapped to a half-unit grid for a pixel feel). */
const LAYOUT = stringNodes.map((_, i) => {
  const a = (i / N) * Math.PI * 2 - Math.PI / 2;
  return {
    x: Math.round(Math.cos(a) * RING_RX * 2) / 2,
    z: Math.round(Math.sin(a) * RING_RZ * 2) / 2,
    floors: HEIGHTS[i % HEIGHTS.length],
    w: i % 3 === 0 ? 1.1 : 0.9,
  };
});
/** Build timeline per building (fractions of section progress). */
const B_START = (i: number) => (i / N) * 0.68;
const B_DUR = 0.2;
const B_END = (i: number) => B_START(i) + B_DUR;

export default function SkillCitySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const legendRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const legendHoverRef = useRef<number | null>(null);
  const hudRef = useRef<HTMLSpanElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const fallbackRef = useRef<HTMLUListElement>(null);
  const selectedRef = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced = prefersReducedMotion();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      canvas.style.display = "none";
      labelRefs.current.forEach((el) => el && (el.style.display = "none"));
      fallbackRef.current?.removeAttribute("hidden");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // ---------------------------------------------------------------
    // Scene, camera, lights, colours
    // ---------------------------------------------------------------
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    const target = new THREE.Vector3(0, 1.3, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(5, 10, 3);
    scene.add(sun);

    const neutral = new THREE.Color(1, 1, 1);
    const cBody = resolveCssColor("var(--m-bg-tertiary)") ?? new THREE.Color(0.1, 0.12, 0.19);
    const cPlate = resolveCssColor("var(--m-bg-secondary)") ?? cBody;
    const cGrid = resolveCssColor("var(--m-border)") ?? cBody;
    const cDark = resolveCssColor("var(--m-border-strong)") ?? cBody;
    const cTower = resolveCssColor("var(--m-teal-bright)") ?? neutral;
    const cSign = resolveCssColor("var(--m-red)") ?? cTower;
    const cPulse = resolveCssColor("var(--m-text-primary)") ?? neutral;
    const accents = stringNodes.map((_, i) => resolveCssColor(accentToken(i)) ?? cTower);

    // Ground plate + grid
    const geomPlate = new THREE.BoxGeometry(12, 0.16, 9.4);
    const matPlate = new THREE.MeshStandardMaterial({ color: cPlate, roughness: 0.9 });
    const plate = new THREE.Mesh(geomPlate, matPlate);
    plate.position.y = -0.08;
    scene.add(plate);
    const grid = new THREE.GridHelper(12, 24, cGrid, cGrid);
    grid.scale.z = 9.4 / 12;
    grid.position.y = 0.002;
    scene.add(grid);

    // ---------------------------------------------------------------
    // Floors (one instance per floor across every building + tower)
    // ---------------------------------------------------------------
    interface FloorRef { b: number; level: number } // b = -1 → tower
    const floors: FloorRef[] = [];
    for (let level = 0; level < TOWER_FLOORS; level++) floors.push({ b: -1, level });
    LAYOUT.forEach((l, b) => {
      for (let level = 0; level < l.floors; level++) floors.push({ b, level });
    });
    const F = floors.length;

    const geomBox = new THREE.BoxGeometry(1, 1, 1);
    const matBody = new THREE.MeshStandardMaterial({ color: cBody, roughness: 0.55, metalness: 0.15 });
    const bodyMesh = new THREE.InstancedMesh(geomBox, matBody, F);
    const matWin = new THREE.MeshBasicMaterial();
    const winMesh = new THREE.InstancedMesh(geomBox, matWin, F);
    const matRoof = new THREE.MeshBasicMaterial();
    const roofMesh = new THREE.InstancedMesh(geomBox, matRoof, N + 1);
    [bodyMesh, winMesh, roofMesh].forEach((m) => {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      scene.add(m);
    });
    for (let i = 0; i < F; i++) winMesh.setColorAt(i, cDark);
    for (let i = 0; i <= N; i++) roofMesh.setColorAt(i, i === N ? cTower : accents[i]);

    // ---------------------------------------------------------------
    // Sky-bridges: one spoke per building → GR tower
    // ---------------------------------------------------------------
    interface Bridge { from: number; to: number; pts: THREE.Vector3[]; offset: number }
    const bridges: Bridge[] = [];
    const towerTop = TOWER_FLOORS * FLOOR_H;
    const edgeLine = (ax: number, az: number, aw: number, bx: number, bz: number, bw: number, y: number) => {
      const a = new THREE.Vector3(ax, y, az);
      const b = new THREE.Vector3(bx, y, bz);
      const dist = a.distanceTo(b);
      const t0 = aw / 2 / dist;
      const t1 = 1 - bw / 2 / dist;
      const n = Math.max(2, Math.floor(((t1 - t0) * dist) / BRIDGE_STEP));
      return Array.from({ length: n + 1 }, (_, k) => new THREE.Vector3().lerpVectors(a, b, t0 + ((t1 - t0) * k) / n));
    };
    LAYOUT.forEach((l, i) => {
      const y = (Math.min(l.floors, TOWER_FLOORS) - 0.5) * FLOOR_H;
      bridges.push({ from: i, to: -1, pts: edgeLine(l.x, l.z, l.w, 0, 0, TOWER_W, y), offset: i * 0.37 });
    });
    const bridgeCubes = bridges.reduce((sum, b) => sum + b.pts.length, 0);
    const geomBridge = new THREE.BoxGeometry(0.13, 0.13, 0.13);
    const matBridge = new THREE.MeshBasicMaterial();
    const bridgeMesh = new THREE.InstancedMesh(geomBridge, matBridge, bridgeCubes);
    const geomPulse = new THREE.BoxGeometry(0.22, 0.22, 0.22);
    const matPulse = new THREE.MeshBasicMaterial({ color: cPulse });
    const pulseMesh = new THREE.InstancedMesh(geomPulse, matPulse, bridges.length);
    [bridgeMesh, pulseMesh].forEach((m) => {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false;
      scene.add(m);
    });
    {
      let k = 0;
      bridges.forEach((b) => b.pts.forEach(() => bridgeMesh.setColorAt(k++, accents[b.from])));
    }

    // ---------------------------------------------------------------
    // GR sign on the tower (billboarded to face the camera)
    // ---------------------------------------------------------------
    const signCells: THREE.Vector3[] = [];
    {
      const glyphs = ["G", "R"].map((ch) => GLYPHS[ch]);
      const width = glyphs[0][0].length + 1 + glyphs[1][0].length;
      let x0 = 0;
      glyphs.forEach((g) => {
        g.forEach((row, r) =>
          [...row].forEach((px, c) => {
            if (px === "#") {
              signCells.push(
                new THREE.Vector3((x0 + c - (width - 1) / 2) * SIGN_CELL, (GLYPH_ROWS - 1 - r) * SIGN_CELL, 0)
              );
            }
          })
        );
        x0 += g[0].length + 1;
      });
    }
    const sign = new THREE.Group();
    sign.position.set(0, towerTop + 0.35, 0);
    scene.add(sign);
    const geomSign = new THREE.BoxGeometry(SIGN_CELL * 0.9, SIGN_CELL * 0.9, SIGN_CELL * 0.9);
    const matSign = new THREE.MeshBasicMaterial({ color: cSign });
    const signMesh = new THREE.InstancedMesh(geomSign, matSign, signCells.length);
    sign.add(signMesh);
    {
      const d = new THREE.Object3D();
      signCells.forEach((p, i) => {
        d.position.copy(p);
        d.updateMatrix();
        signMesh.setMatrixAt(i, d.matrix);
      });
    }

    // ---------------------------------------------------------------
    // Sizing, scroll, pointer
    // ---------------------------------------------------------------
    let viewW = 1;
    let viewH = 1;
    const resize = () => {
      viewW = stage.clientWidth;
      viewH = stage.clientHeight;
      if (!viewW || !viewH) return;
      renderer.setSize(viewW, viewH, false);
      const aspect = viewW / viewH;
      // Fit the ~12×9.4 plate plus tower height in either orientation
      const H = Math.max(9.6, 12.6 / aspect);
      camera.left = (-H * aspect) / 2;
      camera.right = (H * aspect) / 2;
      camera.top = H / 2;
      camera.bottom = -H / 2;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    let progress = reduced ? 1 : 0;
    const onScroll = () => {
      if (reduced || !sectionRef.current) return;
      const r = sectionRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const lead = vh * 0.45;
      const span = (r.height - vh + lead) * 0.8;
      progress = span > 0 ? clamp01((lead - r.top) / span) : 1;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hovered: number | null = null;
    const pickBuilding = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObject(bodyMesh, false)[0];
      if (hit?.instanceId === undefined) return null;
      const b = floors[hit.instanceId].b;
      return b >= 0 ? b : null;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovered = pickBuilding(e);
      canvas.style.cursor = hovered !== null ? "pointer" : "default";
    };
    const onClick = (e: MouseEvent) => {
      const b = pickBuilding(e as PointerEvent);
      setSelected((prev) => (b === null || prev === b ? null : b));
    };
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("click", onClick);

    // ---------------------------------------------------------------
    // Animation loop
    // ---------------------------------------------------------------
    const dummy = new THREE.Object3D();
    const proj = new THREE.Vector3();
    const tmpColor = new THREE.Color();
    const built = new Array<boolean>(N).fill(false);
    let lastHud = "";
    let shown = progress;
    let raf = 0;

    const buildingProgress = (b: number) => (b < 0 ? clamp01(shown / 0.85) : clamp01((shown - B_START(b)) / B_DUR));

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      shown += (progress - shown) * (reduced ? 1 : 0.12);
      const sel = selectedRef.current;
      const focus = sel ?? legendHoverRef.current ?? hovered;

      // Camera orbit: scroll-driven sweep plus a gentle idle sway
      const az = THREE.MathUtils.degToRad(-50 + shown * 75 + (reduced ? 0 : Math.sin(now * 0.00025) * 4));
      const el = THREE.MathUtils.degToRad(32);
      camera.position.set(
        target.x + Math.cos(el) * Math.sin(az) * 20,
        target.y + Math.sin(el) * 20,
        target.z + Math.cos(el) * Math.cos(az) * 20
      );
      camera.lookAt(target);

      // Floors drop in and stack
      let builtCount = 0;
      const placed = new Array<number>(N + 1).fill(0);
      floors.forEach((f, i) => {
        const isTower = f.b < 0;
        const total = isTower ? TOWER_FLOORS : LAYOUT[f.b].floors;
        const lp = buildingProgress(f.b);
        const t = clamp01(lp * total - f.level);
        const x = isTower ? 0 : LAYOUT[f.b].x;
        const z = isTower ? 0 : LAYOUT[f.b].z;
        const w = isTower ? TOWER_W : LAYOUT[f.b].w;
        if (t <= 0) {
          dummy.scale.setScalar(0.0001);
          dummy.updateMatrix();
          bodyMesh.setMatrixAt(i, dummy.matrix);
          winMesh.setMatrixAt(i, dummy.matrix);
          return;
        }
        if (t >= 1) placed[isTower ? N : f.b]++;
        const drop = reduced ? 0 : (1 - smooth(t)) * 1.4;
        const y = f.level * FLOOR_H + FLOOR_H / 2 + drop;
        dummy.position.set(x, y, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(w, FLOOR_H * 0.96, w);
        dummy.updateMatrix();
        bodyMesh.setMatrixAt(i, dummy.matrix);
        dummy.scale.set(w * 1.03, FLOOR_H * 0.3, w * 1.03);
        dummy.updateMatrix();
        winMesh.setMatrixAt(i, dummy.matrix);

        const complete = lp >= 1;
        const base = isTower ? cTower : accents[f.b];
        const dim = focus !== null && f.b !== focus && !isTower;
        if (complete) tmpColor.copy(base).multiplyScalar(dim ? 0.3 : f.b === focus ? 1.25 : 1);
        else tmpColor.copy(cDark);
        winMesh.setColorAt(i, tmpColor);
      });

      // Roof caps on top of the placed floors
      for (let b = 0; b <= N; b++) {
        const isTower = b === N;
        const count = placed[b];
        if (count === 0) {
          dummy.scale.setScalar(0.0001);
        } else {
          const w = isTower ? TOWER_W : LAYOUT[b].w;
          dummy.position.set(isTower ? 0 : LAYOUT[b].x, count * FLOOR_H + 0.03, isTower ? 0 : LAYOUT[b].z);
          dummy.scale.set(w * 1.06, 0.06, w * 1.06);
        }
        dummy.updateMatrix();
        roofMesh.setMatrixAt(b, dummy.matrix);
        if (!isTower) {
          const complete = buildingProgress(b) >= 1;
          if (complete) builtCount++;
          built[b] = complete;
        }
      }

      // Bridges grow once their buildings are complete; pulses run along them
      let k = 0;
      bridges.forEach((br, bi) => {
        const ready = br.to < 0 ? B_END(br.from) : Math.max(B_END(br.from), B_END(br.to));
        const bl = clamp01((shown - ready - 0.01) / 0.08);
        const involved = focus === null || br.from === focus || br.to === focus;
        const n = br.pts.length;
        br.pts.forEach((p, idx) => {
          const on = idx / (n - 1) <= bl && bl > 0;
          dummy.position.copy(p);
          dummy.scale.setScalar(on ? (involved ? 1 : 0.55) : 0.0001);
          dummy.updateMatrix();
          bridgeMesh.setMatrixAt(k++, dummy.matrix);
        });
        if (bl >= 1 && !reduced && involved) {
          const speed = focus !== null ? 0.0009 : 0.00045;
          const u = (now * speed + br.offset) % 1;
          const fi = u * (n - 1);
          const a = br.pts[Math.floor(fi)];
          const b = br.pts[Math.min(n - 1, Math.floor(fi) + 1)];
          dummy.position.lerpVectors(a, b, fi - Math.floor(fi));
          dummy.scale.setScalar(1);
        } else {
          dummy.scale.setScalar(0.0001);
        }
        dummy.updateMatrix();
        pulseMesh.setMatrixAt(bi, dummy.matrix);
      });

      // Tower sign appears once the tower is complete
      const towerDone = buildingProgress(-1) >= 1;
      sign.quaternion.copy(camera.quaternion);
      const sTarget = towerDone ? 1 : 0;
      sign.scale.setScalar(reduced ? Math.max(0.0001, sTarget) : Math.max(0.0001, sign.scale.x + (sTarget - sign.scale.x) * 0.12));

      bodyMesh.instanceMatrix.needsUpdate = true;
      winMesh.instanceMatrix.needsUpdate = true;
      if (winMesh.instanceColor) winMesh.instanceColor.needsUpdate = true;
      roofMesh.instanceMatrix.needsUpdate = true;
      bridgeMesh.instanceMatrix.needsUpdate = true;
      pulseMesh.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      // Project HTML labels onto building tops
      labelRefs.current.forEach((label, b) => {
        if (!label) return;
        const l = LAYOUT[b];
        proj.set(l.x, l.floors * FLOOR_H + 0.25, l.z).project(camera);
        const sx = ((proj.x + 1) / 2) * viewW;
        const sy = ((1 - proj.y) / 2) * viewH;
        label.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        label.dataset.lit = String(built[b]);
        label.dataset.dim = String(focus !== null && focus !== b);
        label.dataset.active = String(focus === b);
        const chip = legendRefs.current[b];
        if (chip) chip.dataset.lit = String(built[b]);
      });

      const hud = builtCount >= N ? "ONLINE" : `CITY ${pad2(builtCount)}/${pad2(N)}`;
      if (hud !== lastHud) {
        lastHud = hud;
        if (hudRef.current) hudRef.current.textContent = hud;
        if (progressTextRef.current) {
          progressTextRef.current.textContent =
            builtCount >= N
              ? `> ${skillCityCopy.builtHint}`
              : `> ${skillCityCopy.buildingHint} · ${pad2(builtCount)}/${pad2(N)}`;
        }
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("click", onClick);
      [geomPlate, geomBox, geomBridge, geomPulse, geomSign, grid.geometry].forEach((g) => g.dispose());
      [matPlate, matBody, matWin, matRoof, matBridge, matPulse, matSign].forEach((m) => m.dispose());
      (grid.material as THREE.Material).dispose();
      [bodyMesh, winMesh, roofMesh, bridgeMesh, pulseMesh, signMesh].forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, []);

  const selectionText = selected !== null ? `> ${stringNodes[selected].label} ⇄ GR core` : "";

  return (
    <section
      ref={sectionRef}
      aria-labelledby="skill-city-heading"
      className="relative z-10 h-[240vh] px-3 sm:px-6"
    >
      <div className="gr-pcb sticky top-0 mx-auto flex h-[100svh] w-full max-w-7xl flex-col border-x border-white/60 pb-20 sm:pb-24">
        <div className="px-4 pt-24 text-center sm:px-8">
          <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] sm:text-sm">{skillCityCopy.kicker}</p>
          <h2
            id="skill-city-heading"
            className="mx-auto mt-3 max-w-5xl font-pixel text-[clamp(1.5rem,3vw,2.6rem)] leading-tight text-white"
          >
            {skillCityCopy.heading}
          </h2>
        </div>

        <div ref={stageRef} className="relative min-h-0 flex-1 overflow-hidden">
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />

          <span
            ref={hudRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)]/80 px-2 py-1 font-pixel text-[10px] tracking-widest text-[var(--m-text-muted)] sm:left-5 sm:text-[11px]"
          >
            CITY 00/{pad2(N)}
          </span>

          {stringNodes.map((item, b) => (
            <button
              key={item.id}
              type="button"
              ref={(el) => {
                labelRefs.current[b] = el;
              }}
              onClick={() => setSelected((prev) => (prev === b ? null : b))}
              aria-hidden="true"
              tabIndex={-1}
              className="gr-ic absolute top-0 left-0 hidden cursor-pointer data-[active=true]:flex items-center gap-1.5 whitespace-nowrap px-1.5 py-1 font-sans text-[10px] font-semibold text-white focus:outline-none focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)] sm:px-2 sm:text-xs"
              style={{ "--chip-accent": accentToken(b) } as CSSProperties}
            >
              <span aria-hidden="true" className="gr-led size-1.5 shrink-0 sm:size-2" />
              {item.label}
            </button>
          ))}

          <ul ref={fallbackRef} hidden className="flex flex-wrap justify-center gap-2 p-6">
            {stringNodes.map((item, b) => (
              <li
                key={item.id}
                data-lit="true"
                className="gr-ic relative px-3 py-2 text-sm font-semibold text-white"
                style={{ "--chip-accent": accentToken(b) } as CSSProperties}
              >
                {item.label}
              </li>
            ))}
          </ul>
        </div>

        {/* Legend: the clean, accessible way to pick a skill */}
        <ul
          aria-label="Skills in the city"
          className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-3 sm:flex-wrap sm:justify-center sm:px-8"
        >
          {stringNodes.map((item, b) => (
            <li key={item.id} className="shrink-0">
              <button
                type="button"
                ref={(el) => {
                  legendRefs.current[b] = el;
                }}
                onClick={() => setSelected((prev) => (prev === b ? null : b))}
                onMouseEnter={() => (legendHoverRef.current = b)}
                onMouseLeave={() => (legendHoverRef.current = null)}
                onFocus={() => (legendHoverRef.current = b)}
                onBlur={() => (legendHoverRef.current = null)}
                aria-pressed={selected === b}
                className="group flex min-h-8 cursor-pointer items-center gap-1.5 border border-[var(--m-border)] px-2 py-1 font-pixel text-[10px] whitespace-nowrap text-[var(--m-text-muted)] transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--m-teal-bright)] data-[lit=true]:text-[var(--m-text-secondary)] aria-pressed:border-[var(--chip-accent)] aria-pressed:text-white sm:text-[11px]"
                style={{ "--chip-accent": accentToken(b) } as CSSProperties}
              >
                <span
                  aria-hidden="true"
                  className="size-2 shrink-0 bg-[var(--chip-accent)] opacity-25 transition-opacity group-data-[lit=true]:opacity-100"
                />
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        <p className="px-4 text-center font-pixel text-[11px] tracking-wide text-[var(--m-text-muted)] sm:text-xs">
          <span ref={progressTextRef} aria-hidden="true" className={selected !== null ? "hidden" : undefined}>
            {`> ${skillCityCopy.buildingHint}`}
          </span>
          <span aria-live="polite" className="text-[var(--m-text-primary)]">
            {selectionText}
          </span>
          <span aria-hidden="true" className="gr-blink ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] bg-[var(--m-red)]" />
        </p>
      </div>
    </section>
  );
}
