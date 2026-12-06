"use client";

/**
 * Geek Room — Join Hero (/join, three.js)
 *
 * Replaces the JoinPath doorway/portal (2026-12-06: the user didn't like it
 * and picked a "big 3D hero" direction).
 *
 * - The official Geek Room logo (extruded from lib/data/logoVectors.ts, like
 *   LogoScene), large, with glossy standard materials lit by three's built-in
 *   RoomEnvironment for soft reflections. No new dependency.
 * - A soft teal glow behind it and two thin halo rings (teal and orange)
 *   turning slowly on different tilts.
 * - Drag (mouse) or swipe (touch) to spin it, with inertia; afterwards it
 *   springs back to face the viewer. Idle: a gentle sway and float, and the
 *   eyes blink every few seconds.
 * - The canvas is decorative (aria-hidden). `touch-action: pan-y` keeps
 *   vertical page scrolling on phones while horizontal swipes spin the logo.
 *
 * Reduced motion: no idle sway, float, ring spin or blink; dragging still
 * works because the visitor drives it. Without WebGL nothing renders here.
 */

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { G_POINTS, R_POINTS, SLASH_POINTS, EYE_L, EYE_R } from "@/lib/data/logoVectors";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";

function shapeFromPoints(points: [number, number][]) {
  const shape = new THREE.Shape();
  if (!points.length) return shape;
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();
  return shape;
}

export interface JoinHeroProps {
  spinHint: string;
}

export default function JoinHero({ spinHint }: JoinHeroProps) {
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
    const tok = (t: string) => resolveCssColor(t) ?? fb.clone();
    const cTeal = tok("var(--m-teal-bright)");
    const cOrange = tok("var(--m-orange)");
    const cWhite = tok("var(--m-text-primary)");

    const scene = new THREE.Scene();
    const pmrem = track(new THREE.PMREMGenerator(renderer));
    const envTex = track(pmrem.fromScene(new RoomEnvironment(), 0.04).texture);
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 4, 6);
    scene.add(key, new THREE.AmbientLight(0xffffff, 0.3));

    // ---------- glow + halo rings ----------
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = glowCanvas.height = 256;
    const g = glowCanvas.getContext("2d");
    if (g) {
      const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, `#${cTeal.getHexString(THREE.SRGBColorSpace)}`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 256, 256);
    }
    const glowTex = track(new THREE.CanvasTexture(glowCanvas));
    glowTex.colorSpace = THREE.SRGBColorSpace;
    const glow = new THREE.Sprite(
      track(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }))
    );
    glow.scale.setScalar(7.5);
    glow.position.z = -1.2;
    scene.add(glow);

    const ringA = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.35, 0.012, 8, 160)),
      track(new THREE.MeshBasicMaterial({ color: cTeal, transparent: true, opacity: 0.8 }))
    );
    ringA.rotation.set(1.2, 0.25, 0);
    const ringB = new THREE.Mesh(
      track(new THREE.TorusGeometry(2.6, 0.008, 8, 160)),
      track(new THREE.MeshBasicMaterial({ color: cOrange, transparent: true, opacity: 0.6 }))
    );
    ringB.rotation.set(1.35, -0.5, 0.3);
    scene.add(ringA, ringB);

    // ---------- the logo ----------
    const extrude = { depth: 0.38, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.035, bevelSegments: 5, curveSegments: 24 };
    const std = (c: THREE.Color, emissive: number) =>
      track(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: emissive, roughness: 0.38, metalness: 0.05, envMapIntensity: 0.45 }));
    const mTeal = std(cTeal, 0.18);
    const mOrange = std(cOrange, 0.15);
    const mWhite = std(cWhite, 0.25);
    const logo = new THREE.Group();
    logo.add(
      new THREE.Mesh(track(new THREE.ExtrudeGeometry(shapeFromPoints(G_POINTS), extrude)), mTeal),
      new THREE.Mesh(track(new THREE.ExtrudeGeometry(shapeFromPoints(R_POINTS), extrude)), mTeal)
    );
    const slash = new THREE.Mesh(track(new THREE.ExtrudeGeometry(shapeFromPoints(SLASH_POINTS), extrude)), mOrange);
    slash.position.z = 0.03;
    logo.add(slash);
    const eyes: THREE.Mesh[] = [];
    for (const eye of [EYE_L, EYE_R]) {
      const circle = new THREE.Shape();
      circle.absarc(0, 0, eye.radius, 0, Math.PI * 2, false);
      const m = new THREE.Mesh(track(new THREE.ExtrudeGeometry(circle, extrude)), mWhite);
      m.position.set(eye.x, eye.y, 0.02);
      logo.add(m);
      eyes.push(m);
    }
    logo.children.forEach((c) => (c.position.z -= 0.19)); // centre the depth on the pivot
    const pivot = new THREE.Group();
    pivot.add(logo);
    scene.add(pivot);

    // ---------- sizing ----------
    const resize = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // keep the ring (≈5.4 units wide) inside narrow stages
      const halfW = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      camera.position.set(0, 0, Math.max(9, 3.1 / halfW));
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // ---------- drag to spin ----------
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velY = 0;
    let rotY = -0.25;
    let rotX = 0;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      velY = Math.max(-0.25, Math.min(0.25, dx * 0.012)); // capped so a flick can't spin forever
      rotY += velY;
      rotX = Math.max(-0.5, Math.min(0.5, rotX + dy * 0.006));
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      canvas.style.cursor = "grab";
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(stage);

    // ---------- loop ----------
    let raf = 0;
    let last = -1;
    let nextBlink = 2.5;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (last < 0) last = now;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const t = now / 1000;

      if (!dragging) {
        velY *= Math.exp(-dt * 2.2); // inertia after a drag
        rotY += velY;
        if (Math.abs(velY) < 0.004) {
          // settle facing the viewer (nearest full turn) with a gentle sway
          const home = Math.round(rotY / (Math.PI * 2)) * Math.PI * 2 + (reduced ? -0.25 : Math.sin(t * 0.5) * 0.4);
          rotY += (home - rotY) * (1 - Math.exp(-dt * 2.5));
        }
        rotX += (0 - rotX) * (1 - Math.exp(-dt * 3)); // ease back upright
      }
      pivot.rotation.set(rotX, rotY, 0);
      pivot.position.y = reduced ? 0 : Math.sin(t * 1.1) * 0.08;

      if (!reduced) {
        ringA.rotation.z = t * 0.18;
        ringB.rotation.z = -t * 0.12;
        // blink: quick squash of both eyes every few seconds
        if (t > nextBlink + 0.18) nextBlink = t + 3 + Math.random() * 3;
        const b = t > nextBlink ? Math.sin(((t - nextBlink) / 0.18) * Math.PI) : 0;
        eyes.forEach((e) => (e.scale.y = 1 - b * 0.9));
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      disposables.forEach((d) => d.dispose());
    };
  }, []);

  if (noWebgl) return null;

  return (
    <div className="relative">
      <div ref={stageRef} className="h-[320px] w-full sm:h-[440px] lg:h-[520px]">
        <canvas ref={canvasRef} aria-hidden="true" className="block size-full cursor-grab touch-pan-y" />
      </div>
      <p aria-hidden="true" className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-pixel text-[11px] tracking-widest text-[var(--m-text-muted)] uppercase">
        ⟲ {spinHint}
      </p>
    </div>
  );
}
