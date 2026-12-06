"use client";

/**
 * Geek Room — Proof Forge ("Show up curious. Leave with proof.", three.js)
 *
 * Closing section above the footer. Replaces LogoShowcaseSection (kept on
 * disk). Copy: `proofForgeCopy` (lib/data/mistralHome.ts).
 *
 * - 200vh section, sticky 100svh stage, full-bleed three.js canvas.
 * - Start: a big voxel "?" (pixel font glyph, each cell split into 2×2
 *   sub-voxels, three deep) floats and jitters, curious.
 * - Scroll: the "?" breaks apart, the voxels swirl and rebuild as a glowing
 *   "✓". When it locks in, a pixel burst fires, "Leave with proof." lights up
 *   and the CTAs come forward. A meter shows curious → proof.
 * - The cursor pushes nearby voxels away (mouse only). Spare voxels drift as
 *   dust in the squad colours.
 *
 * Reduced motion: shows the finished ✓ with no jitter, swirl, burst or repel.
 * Without WebGL the canvas hides; the text and CTAs work on their own.
 */

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { proofForgeCopy } from "@/lib/data/mistralHome";
import { GLYPHS } from "@/lib/data/pixelFont";
import { MistralSlideButton } from "@/components/ui/MistralUI";
import { prefersReducedMotion } from "@/lib/animations/anime";
import { resolveCssColor } from "@/lib/utils/cssColor";

const SUB = 0.3; // sub-voxel size
const DEPTH = 3;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => t * t * (3 - 2 * t);

function glyphVoxels(ch: string) {
  const rows = GLYPHS[ch] ?? [];
  const w = rows[0]?.length ?? 0;
  const out: THREE.Vector3[] = [];
  rows.forEach((row, r) =>
    [...row].forEach((c, col) => {
      if (c !== "#") return;
      for (let sx = 0; sx < 2; sx++)
        for (let sy = 0; sy < 2; sy++)
          for (let d = 0; d < DEPTH; d++)
            out.push(
              new THREE.Vector3(
                ((col - (w - 1) / 2) * 2 + sx - 0.5) * SUB,
                ((rows.length - 1) / 2 - r) * 2 * SUB - (sy - 0.5) * SUB,
                (d - (DEPTH - 1) / 2) * SUB
              )
            );
    })
  );
  return out;
}

const Q = glyphVoxels("?");
const CHECK = glyphVoxels("✓");
const DUST = 90;
const COUNT = Math.max(Q.length, CHECK.length) + DUST;

export default function ProofForgeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const accentRef = useRef<HTMLSpanElement>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const reduced = prefersReducedMotion();

    let progress = reduced ? 1 : 0;
    const onScroll = () => {
      if (reduced) return;
      const el = sectionRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const travel = r.height - window.innerHeight;
      progress = travel > 0 ? clamp01(-r.top / travel) : 0;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const applyUi = (m: number) => {
      const done = m >= 0.98;
      if (accentRef.current) accentRef.current.dataset.on = String(done);
      if (meterRef.current) meterRef.current.style.transform = `scaleX(${m.toFixed(3)})`;
      if (ctaRef.current) ctaRef.current.dataset.on = String(done);
    };

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      canvas.style.display = "none";
      let raf = 0;
      const loop = () => {
        raf = requestAnimationFrame(loop);
        applyUi(smooth(clamp01((progress - 0.15) / 0.6)));
      };
      raf = requestAnimationFrame(loop);
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener("scroll", onScroll);
      };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(5, 7, 9);
    scene.add(key);

    const geom = new THREE.BoxGeometry(SUB * 0.88, SUB * 0.88, SUB * 0.88);
    const mat = new THREE.MeshLambertMaterial();
    const mesh = new THREE.InstancedMesh(geom, mat, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const group = new THREE.Group();
    group.add(mesh);
    scene.add(group);

    const fb = new THREE.Color(1, 1, 1);
    const cCurious = resolveCssColor("var(--m-orange)") ?? fb;
    const cCurious2 = resolveCssColor("var(--m-yellow)") ?? fb;
    const cProof = resolveCssColor("var(--m-teal-bright)") ?? fb;
    const cProof2 = resolveCssColor("var(--color-gr-accent)") ?? fb;
    const dustCols = ["var(--m-yellow)", "var(--m-tangerine)", "var(--m-orange)", "var(--m-red)", "var(--m-teal-bright)"].map(
      (t) => resolveCssColor(t) ?? fb
    );

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const dustHome = Array.from({ length: COUNT }, () => new THREE.Vector3(rand(-9, 9), rand(-5, 5), rand(-6, -1)));
    const swirl = Array.from({ length: COUNT }, (_, i) => {
      const a = (i / COUNT) * Math.PI * 2 * 3;
      return new THREE.Vector3(Math.cos(a) * rand(3, 5.5), rand(-2.5, 2.5), Math.sin(a) * rand(1.5, 3));
    });
    const phase = Array.from({ length: COUNT }, () => Math.random() * Math.PI * 2);
    const cur = dustHome.map((p) => p.clone());
    const burstV = Array.from({ length: COUNT }, () => new THREE.Vector3());

    let viewW = 1;
    let viewH = 1;
    const resize = () => {
      viewW = stage.clientWidth;
      viewH = stage.clientHeight;
      if (!viewW || !viewH) return;
      renderer.setSize(viewW, viewH, false);
      camera.aspect = viewW / viewH;
      camera.position.set(0, 0, camera.aspect < 0.9 ? 15 / Math.max(0.5, camera.aspect) * 0.75 : 15);
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    resize();

    // Cursor → point on the z=0 plane for the repel effect
    const ndc = new THREE.Vector2(9, 9);
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const cursor = new THREE.Vector3(999, 999, 0);
    let hasCursor = false;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduced) return;
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      hasCursor = e.clientY >= r.top && e.clientY <= r.bottom;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const dummy = new THREE.Object3D();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const tgt = new THREE.Vector3();
    const local = new THREE.Vector3();
    const col = new THREE.Color();
    const col2 = new THREE.Color();
    const inv = new THREE.Matrix4();
    let shown = progress;
    let burstFired = false;
    let raf = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const time = now / 1000;
      shown += (progress - shown) * (reduced ? 1 : 0.1);
      // 0 → 1 morph from "?" to "✓" across the middle of the scroll
      const m = smooth(clamp01((shown - 0.15) / 0.6));
      const swirlAmt = reduced ? 0 : Math.sin(m * Math.PI);
      applyUi(m);

      // Burst when the check locks in (once per lock; re-arms when scrolled back)
      if (m >= 0.98 && !burstFired && !reduced) {
        burstFired = true;
        for (let i = 0; i < COUNT; i++) {
          burstV[i].set(rand(-1, 1), rand(-0.4, 1.4), rand(-1, 1)).multiplyScalar(i >= CHECK.length ? 0.25 : 0.12);
        }
      } else if (m < 0.9) burstFired = false;

      if (hasCursor) {
        ray.setFromCamera(ndc, camera);
        ray.ray.intersectPlane(plane, cursor);
        group.updateMatrixWorld();
        inv.copy(group.matrixWorld).invert();
        cursor.applyMatrix4(inv);
      }

      for (let i = 0; i < COUNT; i++) {
        const inQ = i < Q.length;
        const inC = i < CHECK.length;
        // Start pose: "?" with a curious jitter; end pose: "✓"
        if (inQ) {
          a.copy(Q[i]);
          if (!reduced) a.y += Math.sin(time * 2.2 + phase[i]) * 0.05 * (1 - m);
        } else a.copy(dustHome[i]);
        b.copy(inC ? CHECK[i] : dustHome[i]);
        tgt.lerpVectors(a, b, m).lerp(swirl[i], swirlAmt * 0.85);
        if (!inQ && !inC && !reduced) {
          tgt.x += Math.sin(time * 0.3 + phase[i]) * 0.6;
          tgt.y += Math.cos(time * 0.25 + phase[i]) * 0.4;
        }

        // Burst offset decays back to zero
        if (burstV[i].lengthSq() > 1e-6) {
          tgt.addScaledVector(burstV[i], 6);
          burstV[i].multiplyScalar(0.93);
        }

        // Cursor repel
        if (hasCursor && !reduced) {
          local.copy(cur[i]).sub(cursor);
          local.z *= 0.4;
          const d = local.length();
          if (d < 1.6) tgt.addScaledVector(local.normalize(), (1.6 - d) * 1.4);
        }

        cur[i].lerp(tgt, reduced ? 1 : 0.14);
        dummy.position.copy(cur[i]);
        // Tumble scales with the swirl, so cubes settle flat (no snap) as it ends
        const spin = swirlAmt * (4 + phase[i]);
        dummy.rotation.set(spin, spin * 0.7, 0);
        const solid = inQ || inC;
        dummy.scale.setScalar(solid ? 1 : 0.5);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);

        if (solid) {
          const yN = clamp01((cur[i].y + 2) / 4);
          col.copy(cCurious).lerp(cCurious2, yN);
          col2.copy(cProof2).lerp(cProof, yN);
          col.lerp(col2, m);
          if (m >= 0.98 && !reduced) col.multiplyScalar(1 + 0.25 * Math.max(0, Math.sin(time * 3 - cur[i].x)));
        } else {
          col.copy(dustCols[i % dustCols.length]).multiplyScalar(0.6);
        }
        mesh.setColorAt(i, col);
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      group.rotation.y = reduced ? 0 : Math.sin(time * 0.5) * 0.28 + swirlAmt * Math.PI * 0.5;
      group.rotation.x = reduced ? 0 : Math.sin(time * 0.37) * 0.06;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      geom.dispose();
      mat.dispose();
      mesh.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section ref={sectionRef} aria-labelledby="proof-forge-heading" className="relative z-10 h-[200vh] px-3 sm:px-6">
      <div className="gr-pcb sticky top-0 mx-auto flex h-[100svh] w-full max-w-7xl flex-col overflow-hidden border-x border-white/60 pt-24 pb-20 sm:pb-24">
        <div ref={stageRef} className="pointer-events-none absolute inset-0">
          <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />
        </div>

        <div className="relative z-10 px-4 text-center">
          <p className="font-pixel text-xs tracking-wider text-[var(--m-red)] uppercase sm:text-sm">{proofForgeCopy.kicker}</p>
          <h2 id="proof-forge-heading" className="mt-3 font-pixel text-[clamp(1.6rem,3.6vw,3rem)] leading-tight text-white">
            {proofForgeCopy.lead}{" "}
            <span
              ref={accentRef}
              data-on="false"
              className="text-[var(--m-text-muted)] opacity-50 transition-[color,opacity,text-shadow] duration-500 data-[on=true]:text-[var(--m-teal-bright)] data-[on=true]:opacity-100 data-[on=true]:[text-shadow:0_0_24px_color-mix(in_srgb,var(--m-teal-bright)_55%,transparent)]"
            >
              {proofForgeCopy.accent}
            </span>
          </h2>
        </div>

        <div className="flex-1" />

        <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-5 px-4">
          {/* curious → proof meter */}
          <div aria-hidden="true" className="flex w-full items-center gap-3 font-pixel text-[10px] tracking-widest uppercase sm:text-[11px]">
            <span className="text-[var(--m-orange)]">{proofForgeCopy.curiousLabel}</span>
            <span className="relative h-2 flex-1 overflow-hidden border border-[var(--m-border-strong)] bg-[var(--m-bg-secondary)]">
              <span
                ref={meterRef}
                className="absolute inset-0 origin-left"
                style={{
                  transform: "scaleX(0)",
                  backgroundImage: "linear-gradient(90deg, var(--m-orange), var(--m-yellow), var(--m-teal-bright))",
                }}
              />
            </span>
            <span className="text-[var(--m-teal-bright)]">{proofForgeCopy.proofLabel}</span>
          </div>

          <div
            ref={ctaRef}
            data-on="false"
            className="flex flex-wrap items-center justify-center gap-3 opacity-70 transition-[opacity,transform] duration-500 data-[on=true]:translate-y-0 data-[on=true]:opacity-100 sm:translate-y-2 sm:gap-4"
          >
            <MistralSlideButton href={proofForgeCopy.joinCtaHref} label={proofForgeCopy.joinCtaLabel} variant="invert" />
            <MistralSlideButton href={proofForgeCopy.teamsCtaHref} label={proofForgeCopy.teamsCtaLabel} variant="outline" />
          </div>
        </div>
      </div>
    </section>
  );
}
