"use client";

/**
 * Geek Room — Team Orbit (three.js, /teams)
 *
 * A scroll-driven 3D org chart rendered above the roster grid:
 * - Centre: a voxel "GR" core with the President and Vice President beside it.
 * - Inner ring: the 9 domain leads, each a voxel bust in its domain colour
 *   (`allDomains` order, lib/data/domains.ts).
 * - Outer ring: the 9 co-leads on the same spokes, wired to their lead
 *   (matched by `domain`); leads are wired to the core.
 * - On mount the busts fly out of the core. Scrolling the 170vh section tilts
 *   the camera from top-down to an isometric view while the system turns.
 * - Hover a bust: its domain pair lights up, the rest dims, and a label shows
 *   the role (and name once it is no longer a placeholder). Click opens the
 *   existing intro dialog via `onSelect`.
 *
 * The canvas is decorative for assistive tech (aria-hidden): the grid below
 * lists every member as a keyboard-accessible button. No names are invented:
 * placeholder members show their role and "intro coming soon".
 *
 * Reduced motion: no fly-out, idle spin or tilt animation (fixed 3/4 view).
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { allDomains } from "@/lib/data/domains";
import { GLYPHS } from "@/lib/data/pixelFont";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";
import { isPlaceholderText } from "@/lib/utils/team";
import type { TeamMember } from "@/lib/types";

const BUST = ["..###..", ".#####.", ".#####.", "..###..", "...#...", ".#####.", "#######", "#######"];
const BUST_CELLS = BUST.flatMap((row, r) => [...row].flatMap((c, x) => (c === "#" ? [[x - 3, 3.5 - r] as const] : [])));
const CORE_CELLS = (["G", "R"] as const).flatMap((ch, gi) =>
  (GLYPHS[ch] ?? []).flatMap((row, r) => [...row].flatMap((c, x) => (c === "#" ? [[x + gi * 6 - 5, 3 - r] as const] : [])))
);
const CUBE = 0.13;
const R_LEAD = 4.1;
const R_CO = 6.9;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

interface Node {
  member: TeamMember;
  home: THREE.Vector3;
  scale: number;
  colorToken: string;
  /** Index of the lead this node pairs with (domain group), or -1 for executives */
  group: number;
  parent: number | null;
}

function buildNodes(members: TeamMember[]): Node[] {
  const execs = members.filter((m) => m.category === "executive");
  const leads = members.filter((m) => m.category === "lead");
  const coLeads = members.filter((m) => m.category === "co-lead");
  const nodes: Node[] = [];
  execs.forEach((m, i) => {
    nodes.push({
      member: m,
      home: new THREE.Vector3((i - (execs.length - 1) / 2) * 2.2, 0, 0),
      scale: 1.35,
      colorToken: i === 0 ? "var(--m-yellow)" : "var(--m-teal-bright)",
      group: -1,
      parent: null,
    });
  });
  const leadIndex = new Map<string, number>();
  leads.forEach((m, i) => {
    const a = (i / leads.length) * Math.PI * 2 - Math.PI / 2;
    leadIndex.set(m.domain, nodes.length);
    nodes.push({
      member: m,
      home: new THREE.Vector3(Math.cos(a) * R_LEAD, 0, Math.sin(a) * R_LEAD),
      scale: 1.05,
      colorToken: allDomains[i % allDomains.length]?.color ?? "var(--m-teal-bright)",
      group: i,
      parent: null,
    });
  });
  coLeads.forEach((m, i) => {
    const li = leadIndex.get(m.domain);
    const lead = li !== undefined ? nodes[li] : null;
    const a = lead ? Math.atan2(lead.home.z, lead.home.x) : (i / coLeads.length) * Math.PI * 2;
    nodes.push({
      member: m,
      home: new THREE.Vector3(Math.cos(a) * R_CO, 0, Math.sin(a) * R_CO),
      scale: 0.85,
      colorToken: lead?.colorToken ?? "var(--m-text-secondary)",
      group: lead?.group ?? -2 - i,
      parent: li ?? null,
    });
  });
  return nodes;
}

export default function TeamOrbit({ members, onSelect }: { members: TeamMember[]; onSelect: (m: TeamMember) => void }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  const [hover, setHover] = useState<TeamMember | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced = prefersReducedMotion();
    const nodes = buildNodes(members);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      const id = requestAnimationFrame(() => setFailed(true));
      return () => cancelAnimationFrame(id);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 1.7));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2);
    keyLight.position.set(4, 8, 6);
    scene.add(keyLight);

    const fb = new THREE.Color(1, 1, 1);
    const nodeCols = nodes.map((n) => resolveCssColor(n.colorToken) ?? fb);
    const cCore = resolveCssColor("var(--m-teal-bright)") ?? fb;
    const cRing = resolveCssColor("var(--m-border-strong)") ?? fb;

    // Busts + core as one instanced mesh
    const total = nodes.length * BUST_CELLS.length + CORE_CELLS.length;
    const geom = new THREE.BoxGeometry(CUBE * 0.92, CUBE * 0.92, CUBE * 0.92);
    const mat = new THREE.MeshLambertMaterial();
    const mesh = new THREE.InstancedMesh(geom, mat, total);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const system = new THREE.Group();
    scene.add(system);
    scene.add(mesh);

    // Orbit rings (flat) + link lines
    const ringMat = new THREE.LineBasicMaterial({ color: cRing, transparent: true, opacity: 0.6 });
    [R_LEAD, R_CO].forEach((r) => {
      const pts = Array.from({ length: 97 }, (_, i) => {
        const a = (i / 96) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * r, -0.62, Math.sin(a) * r);
      });
      system.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), ringMat));
    });
    const links: { a: number | -1; b: number }[] = [];
    nodes.forEach((n, i) => {
      if (n.member.category === "lead") links.push({ a: -1, b: i });
      if (n.parent !== null) links.push({ a: n.parent, b: i });
    });
    const linkGeom = new THREE.BufferGeometry();
    const linkPos = new Float32Array(links.length * 6);
    const linkCol = new Float32Array(links.length * 6);
    linkGeom.setAttribute("position", new THREE.BufferAttribute(linkPos, 3));
    linkGeom.setAttribute("color", new THREE.BufferAttribute(linkCol, 3));
    const linkMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9 });
    const linkLines = new THREE.LineSegments(linkGeom, linkMat);
    linkLines.frustumCulled = false;
    scene.add(linkLines);

    let viewW = 1;
    let viewH = 1;
    let dist = 20;
    const resize = () => {
      viewW = stage.clientWidth;
      viewH = stage.clientHeight;
      if (!viewW || !viewH) return;
      renderer.setSize(viewW, viewH, false);
      camera.aspect = viewW / viewH;
      dist = camera.aspect < 1 ? 22 / Math.max(0.45, camera.aspect) : 20;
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
    onScroll();

    // Hover by screen-space distance to projected bust centres
    const screen = nodes.map(() => ({ x: 0, y: 0, z: 0 }));
    let pointer: { x: number; y: number } | null = null;
    let hovered = -1;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onLeave = () => {
      pointer = null;
    };
    const pickAt = (x: number, y: number) => {
      let best = -1;
      let bestD = Infinity;
      screen.forEach((s, i) => {
        const radius = (viewW < 640 ? 26 : 34) * nodes[i].scale;
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < radius && s.z < bestD) {
          bestD = s.z;
          best = i;
        }
      });
      return best;
    };
    const onClick = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      const i = pickAt(e.clientX - r.left, e.clientY - r.top);
      if (i >= 0) onSelectRef.current(nodes[i].member);
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick);

    const dummy = new THREE.Object3D();
    const world = nodes.map(() => new THREE.Vector3());
    const off = new THREE.Vector3();
    const proj = new THREE.Vector3();
    const col = new THREE.Color();
    const start = performance.now();
    let shown = progress;
    let lastHover = -2;
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const time = (now - start) / 1000;
      shown += (progress - shown) * (reduced ? 1 : 0.1);
      const intro = reduced ? 1 : smooth(clamp01(time / 1.6));

      // Camera: top-down → isometric as you scroll
      const elev = THREE.MathUtils.degToRad(reduced ? 38 : 72 - shown * 46);
      camera.position.set(0, Math.sin(elev) * dist, Math.cos(elev) * dist);
      camera.lookAt(0, 0, 0);
      const spinY = reduced ? 0 : shown * Math.PI * 0.6 + time * 0.05;
      system.rotation.y = spinY;

      const groupHover = hovered >= 0 ? nodes[hovered].group : null;
      const lit = (i: number) => groupHover === null || nodes[i].group === groupHover || i === hovered;

      // Node world positions (fly out from the core on mount)
      nodes.forEach((n, i) => {
        const stagger = reduced ? 1 : smooth(clamp01(intro * 1.6 - (n.home.length() / R_CO) * 0.6));
        world[i].copy(n.home).multiplyScalar(stagger);
        // Executives stay put beside the core; the rings turn around them
        if (n.group !== -1) world[i].applyAxisAngle(THREE.Object3D.DEFAULT_UP, spinY);
        if (!reduced) world[i].y += Math.sin(time * 1.3 + i) * 0.08;
        if (i === hovered) world[i].y += 0.35;
      });

      // Busts face the camera
      let k = 0;
      nodes.forEach((n, i) => {
        const s = n.scale * (i === hovered ? 1.2 : 1);
        const dim = lit(i) ? 1 : 0.3;
        BUST_CELLS.forEach(([x, y], ci) => {
          off.set(x * CUBE * s, y * CUBE * s, 0).applyQuaternion(camera.quaternion);
          dummy.position.copy(world[i]).add(off);
          dummy.quaternion.copy(camera.quaternion);
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          mesh.setMatrixAt(k, dummy.matrix);
          col.copy(nodeCols[i]).multiplyScalar((ci < 14 ? 1.1 : 0.85) * dim);
          mesh.setColorAt(k++, col);
        });
      });
      CORE_CELLS.forEach(([x, y]) => {
        off.set(x * CUBE * 1.5, y * CUBE * 1.5, 0).applyQuaternion(camera.quaternion);
        // GR core floats above the executives so they never overlap
        dummy.position.set(0, 2.5, -0.4).add(off);
        if (!reduced) dummy.position.y += Math.sin(time * 1.1) * 0.06;
        dummy.quaternion.copy(camera.quaternion);
        dummy.scale.setScalar(1.5);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
        mesh.setColorAt(k++, col.copy(cCore).multiplyScalar(groupHover === null ? 1 : 0.6));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      // Links
      links.forEach((l, li) => {
        const ax = l.a < 0 ? 0 : world[l.a].x;
        const ay = l.a < 0 ? 2.0 : world[l.a].y;
        const az = l.a < 0 ? -0.4 : world[l.a].z;
        const b = world[l.b];
        linkPos.set([ax, ay - 0.3, az, b.x, b.y - 0.3, b.z], li * 6);
        const on = lit(l.b);
        col.copy(nodeCols[l.b]).multiplyScalar(on ? (groupHover === null ? 0.55 : 1) : 0.12);
        linkCol.set([col.r, col.g, col.b, col.r, col.g, col.b], li * 6);
      });
      linkGeom.attributes.position.needsUpdate = true;
      linkGeom.attributes.color.needsUpdate = true;

      renderer.render(scene, camera);

      // Screen positions for picking + hover label
      nodes.forEach((_, i) => {
        proj.copy(world[i]).project(camera);
        screen[i].x = ((proj.x + 1) / 2) * viewW;
        screen[i].y = ((1 - proj.y) / 2) * viewH;
        screen[i].z = proj.z;
      });
      hovered = pointer ? pickAt(pointer.x, pointer.y) : -1;
      canvas.style.cursor = hovered >= 0 ? "pointer" : "default";
      if (hovered !== lastHover) {
        lastHover = hovered;
        setHover(hovered >= 0 ? nodes[hovered].member : null);
      }
      if (hovered >= 0 && labelRef.current) {
        const s = screen[hovered];
        labelRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${(s.y - 52 * nodes[hovered].scale).toFixed(1)}px, 0) translate(-50%, -100%)`;
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick);
      system.traverse((o) => {
        if (o instanceof THREE.Line) o.geometry.dispose();
      });
      [geom, linkGeom].forEach((g) => g.dispose());
      [mat, ringMat, linkMat].forEach((m) => m.dispose());
      mesh.dispose();
      renderer.dispose();
    };
  }, [members]);

  if (failed) return null;

  const named = hover && !isPlaceholderText(hover.name);

  return (
    <div ref={sectionRef} className="relative h-[170vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col pt-20">
        <div ref={stageRef} className="relative min-h-0 flex-1">
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />
          {hover && (
            <div
              ref={labelRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)]/95 px-2.5 py-1.5 text-center whitespace-nowrap shadow-[4px_4px_0_rgba(0,0,0,0.5)]"
            >
              <p className="font-pixel text-xs text-white">{named ? hover.name : hover.role}</p>
              <p className="font-pixel text-[10px] text-[var(--m-text-muted)]">
                {named ? hover.role : "intro coming soon"} · click to open
              </p>
            </div>
          )}
        </div>
        <p className="pb-6 text-center font-pixel text-[10px] text-[var(--m-text-muted)] sm:text-[11px]">
          &gt; hover a builder · click to read their intro · full roster below
        </p>
      </div>
    </div>
  );
}
