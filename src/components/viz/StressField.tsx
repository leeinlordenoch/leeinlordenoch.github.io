"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  blendFields,
  buildMesh,
  emptyField,
  evaluateField,
  loadCases,
  maxDisplacement,
  vonMises,
  type LoadCaseId,
  type NodalField,
} from "@/lib/kirsch";
import { contourRamp, ink } from "@/lib/colors";

const BAND_MAX = 4; // legend range, σ_vm / σ₀
const BANDS = contourRamp.length;
const PAD = 30; // canvas padding for load arrows, px
const DISP_TARGET = 0.22; // max displayed displacement, in hole radii

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

interface Probe {
  x: number;
  y: number;
  /** Width of the canvas, to keep the tooltip inside it */
  w: number;
  vm: number;
  r: number;
  thetaDeg: number;
}

/**
 * Homepage figure: von Mises stress around a circular hole in a plate, from the
 * Kirsch analytical solution, drawn as banded contours on an FE-style mesh.
 * The load ramps up once on first view; the reader can switch the remote load
 * and probe values with the pointer.
 */
export function StressField() {
  const mesh = useMemo(() => buildMesh(), []);
  const fields = useMemo(() => {
    const out = {} as Record<LoadCaseId, NodalField>;
    (Object.keys(loadCases) as LoadCaseId[]).forEach((k) => (out[k] = evaluateField(mesh, loadCases[k].loads)));
    return out;
  }, [mesh]);

  const [caseId, setCaseId] = useState<LoadCaseId>("uniaxial");
  const [probe, setProbe] = useState<Probe | null>(null);
  const [peak, setPeak] = useState(0);

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });

  // animation state, kept in refs so drawing does not re-render React
  const current = useRef<NodalField>(emptyField(mesh.r.length));
  const from = useRef<NodalField>(emptyField(mesh.r.length));
  const target = useRef<NodalField>(fields.uniaxial);
  const lambda = useRef(0);
  const dispScale = useRef(DISP_TARGET / maxDisplacement(fields.uniaxial));
  const raf = useRef<number | null>(null);
  const reduced = useRef(false);
  const vmNodes = useRef(new Float64Array(mesh.r.length));
  // read inside draw() so frames from a running animation use the current load case
  const caseRef = useRef<LoadCaseId>("uniaxial");

  const transform = useCallback(() => {
    const { w, h } = size.current;
    const sx = (w - 2 * PAD) / mesh.width;
    const sy = (h - 2 * PAD) / mesh.height;
    const s = Math.min(sx, sy);
    const ox = w / 2;
    const oy = h / 2;
    return { s, ox, oy };
  }, [mesh]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { w, h, dpr } = size.current;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const { s, ox, oy } = transform();
    const f = current.current;
    const lam = lambda.current;
    const ds = dispScale.current * lam;
    const n = mesh.r.length;

    // deformed nodal positions and nodal von Mises stress
    const px = new Float64Array(n);
    const py = new Float64Array(n);
    let maxVm = 0;
    for (let k = 0; k < n; k++) {
      const c = Math.cos(mesh.theta[k]);
      const sn = Math.sin(mesh.theta[k]);
      const ux = f.ur[k] * c - f.ut[k] * sn;
      const uy = f.ur[k] * sn + f.ut[k] * c;
      px[k] = ox + (mesh.xy[2 * k] + ds * ux) * s;
      py[k] = oy - (mesh.xy[2 * k + 1] + ds * uy) * s;
      const vm = lam * vonMises(f.srr[k], f.stt[k], f.srt[k]);
      vmNodes.current[k] = vm;
      if (vm > maxVm) maxVm = vm;
    }

    // group triangles by contour band so each band is one fill call
    const paths = Array.from({ length: BANDS }, () => new Path2D());
    const edges = new Path2D();
    const T = mesh.tris;
    for (let t = 0; t < T.length; t += 3) {
      const a = T[t];
      const b = T[t + 1];
      const c = T[t + 2];
      const vm = (vmNodes.current[a] + vmNodes.current[b] + vmNodes.current[c]) / 3;
      const band = Math.min(BANDS - 1, Math.max(0, Math.floor((vm / BAND_MAX) * BANDS)));
      const p = paths[band];
      p.moveTo(px[a], py[a]);
      p.lineTo(px[b], py[b]);
      p.lineTo(px[c], py[c]);
      p.closePath();
      edges.moveTo(px[a], py[a]);
      edges.lineTo(px[b], py[b]);
      edges.lineTo(px[c], py[c]);
      edges.closePath();
    }
    paths.forEach((p, i) => {
      ctx.fillStyle = contourRamp[i];
      ctx.fill(p);
      // stroke in the fill colour to hide anti-aliasing seams between triangles
      ctx.strokeStyle = contourRamp[i];
      ctx.lineWidth = 0.6;
      ctx.stroke(p);
    });
    ctx.strokeStyle = "rgba(20, 32, 51, 0.13)";
    ctx.lineWidth = 0.5;
    ctx.stroke(edges);

    // hole and outer boundary
    const outline = (idx: number[]) => {
      ctx.beginPath();
      idx.forEach((k, i) => (i === 0 ? ctx.moveTo(px[k], py[k]) : ctx.lineTo(px[k], py[k])));
      ctx.closePath();
    };
    ctx.strokeStyle = ink[1];
    ctx.lineWidth = 1.1;
    outline(mesh.outer);
    ctx.stroke();
    outline(mesh.hole);
    ctx.fillStyle = ink.paper;
    ctx.fill();
    ctx.stroke();

    drawTractions(ctx, caseRef.current, ox, oy, s, mesh.width, mesh.height, lam);

    if (lam > 0.999) setPeak((p) => (Math.abs(p - maxVm) > 1e-3 ? maxVm : p));
  }, [mesh, transform]);

  // animate from current state to target
  const animate = useCallback(
    (duration: number, rampLoad: boolean) => {
      if (raf.current) cancelAnimationFrame(raf.current);
      const start = performance.now();
      const startLam = lambda.current;
      const snapshot = emptyField(mesh.r.length);
      blendFields(current.current, current.current, 0, snapshot);
      from.current = snapshot;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        if (rampLoad) {
          lambda.current = startLam + (1 - startLam) * easeOut(t);
          blendFields(target.current, target.current, 0, current.current);
        } else {
          blendFields(from.current, target.current, easeInOut(t), current.current);
        }
        draw();
        if (t < 1) raf.current = requestAnimationFrame(step);
      };
      raf.current = requestAnimationFrame(step);
    },
    [draw, mesh],
  );

  // size the canvas to its container
  useEffect(() => {
    const el = wrapRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const resize = () => {
      const w = el.clientWidth;
      const h = Math.round(((w - 2 * PAD) / mesh.width) * mesh.height + 2 * PAD);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    return () => ro.disconnect();
  }, [draw, mesh]);

  // one orchestrated moment: the load ramps up when the figure first appears
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) {
      lambda.current = 1;
      blendFields(fields.uniaxial, fields.uniaxial, 0, current.current);
      draw();
      return;
    }
    const el = wrapRef.current;
    if (!el) return;
    let started = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!started && entries.some((e) => e.isIntersecting)) {
          started = true;
          animate(1800, true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (raf.current) cancelAnimationFrame(raf.current);
    };
    // run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectCase = (id: LoadCaseId) => {
    if (id === caseId) return;
    setCaseId(id);
    caseRef.current = id;
    target.current = fields[id];
    dispScale.current = DISP_TARGET / maxDisplacement(fields[id]);
    setPeak(0);
    if (reduced.current) {
      lambda.current = 1;
      blendFields(fields[id], fields[id], 0, current.current);
      requestAnimationFrame(draw);
    } else if (lambda.current < 1) {
      animate(1200, true);
    } else {
      animate(800, false);
    }
  };

  // redraw when the load case changes so the traction arrows update
  useEffect(() => {
    draw();
  }, [caseId, draw]);

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const { s, ox, oy } = transform();
    const x = (mx - ox) / s;
    const y = -(my - oy) / s;
    const r = Math.hypot(x, y);
    if (r < 1 || Math.abs(x) > mesh.width / 2 || Math.abs(y) > mesh.height / 2) {
      setProbe(null);
      return;
    }
    let best = 0;
    let bestD = Infinity;
    for (let k = 0; k < mesh.r.length; k++) {
      const d = (mesh.xy[2 * k] - x) ** 2 + (mesh.xy[2 * k + 1] - y) ** 2;
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    let th = (Math.atan2(y, x) * 180) / Math.PI;
    if (th < 0) th += 360;
    setProbe({ x: mx, y: my, w: rect.width, vm: vmNodes.current[best], r, thetaDeg: th });
  };

  return (
    <div className="ui">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div role="group" aria-label="Remote loading" className="inline-flex rounded-md border border-rule bg-paper p-0.5">
          {(Object.keys(loadCases) as LoadCaseId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={caseId === id}
              onClick={() => selectCase(id)}
              className={`rounded-[5px] px-2.5 py-1 text-caption transition-colors sm:px-3 ${
                caseId === id ? "bg-ink text-paper" : "text-ink-2 hover:text-ink"
              }`}
            >
              {loadCases[id].label}
            </button>
          ))}
        </div>
        <p className="text-caption text-ink-2 tabular-nums" aria-live="polite">
          Peak <span className="font-serif italic">σ</span>
          <sub>vm</sub>/<span className="font-serif italic">σ</span>
          <sub>0</sub> = {peak > 0 ? peak.toFixed(2) : "…"}
        </p>
      </div>

      <div ref={wrapRef} className="relative">
        <canvas
          ref={canvasRef}
          className="block w-full touch-none select-none"
          role="img"
          aria-label={`Banded von Mises stress contours around a circular hole in a plate under ${loadCases[caseId].label.toLowerCase()}, from the Kirsch analytical solution. Stress is highest at the edge of the hole.`}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setProbe(null)}
        />
        {probe && (
          <div
            className="pointer-events-none absolute z-10 rounded border border-rule bg-paper/95 px-2 py-1 text-caption text-ink shadow-sm"
            style={{
              left: Math.min(probe.x + 12, probe.w - 150),
              top: Math.max(probe.y - 44, 0),
            }}
          >
            <div className="tabular-nums">
              <span className="font-serif italic">σ</span>
              <sub>vm</sub>/<span className="font-serif italic">σ</span>
              <sub>0</sub> = {probe.vm.toFixed(2)}
            </div>
            <div className="text-ink-3 tabular-nums">
              r/a = {probe.r.toFixed(2)}, θ = {probe.thetaDeg.toFixed(0)}°
            </div>
          </div>
        )}
      </div>

      <ContourLegend />
    </div>
  );
}

function ContourLegend() {
  return (
    <div className="mt-3 flex items-center gap-3">
      <span className="shrink-0 text-caption text-ink-2">
        <span className="font-serif italic">σ</span>
        <sub>vm</sub>/<span className="font-serif italic">σ</span>
        <sub>0</sub>
      </span>
      <div className="relative w-full max-w-[22rem]">
        <div className="flex h-2.5 overflow-hidden rounded-[2px]">
          {contourRamp.map((c) => (
            <span key={c} className="flex-1" style={{ background: c }} />
          ))}
        </div>
        <div className="relative mt-1 h-4 text-[0.6875rem] text-ink-3 tabular-nums">
          {[0, 1, 2, 3, 4].map((v) => (
            <span key={v} className="absolute -translate-x-1/2" style={{ left: `${(v / BAND_MAX) * 100}%` }}>
              {v}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Arrows showing the remote tractions on the plate edges. */
function drawTractions(
  ctx: CanvasRenderingContext2D,
  id: LoadCaseId,
  ox: number,
  oy: number,
  s: number,
  W: number,
  H: number,
  lam: number,
) {
  const len = 18 * Math.max(lam, 0.15);
  ctx.strokeStyle = ink[2];
  ctx.fillStyle = ink[2];
  ctx.lineWidth = 1;
  const arrow = (x: number, y: number, dx: number, dy: number) => {
    const x2 = x + dx * len;
    const y2 = y + dy * len;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    const hx = -dx * 5;
    const hy = -dy * 5;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 + hx - hy * 0.55, y2 + hy + hx * 0.55);
    ctx.lineTo(x2 + hx + hy * 0.55, y2 + hy - hx * 0.55);
    ctx.closePath();
    ctx.fill();
  };
  const L = ox - (W / 2) * s;
  const R = ox + (W / 2) * s;
  const Tp = oy - (H / 2) * s;
  const B = oy + (H / 2) * s;
  const ys = [-0.36, -0.12, 0.12, 0.36].map((f) => oy + f * H * s);
  const xs = [-0.36, -0.12, 0.12, 0.36].map((f) => ox + f * W * s);
  const gap = 3;
  if (id === "uniaxial" || id === "biaxial") {
    ys.forEach((y) => {
      arrow(R + gap, y, 1, 0);
      arrow(L - gap, y, -1, 0);
    });
  }
  if (id === "biaxial") {
    xs.forEach((x) => {
      arrow(x, Tp - gap, 0, -1);
      arrow(x, B + gap, 0, 1);
    });
  }
  if (id === "shear") {
    // tangential tractions: up on the right, down on the left, right on top, left on bottom
    ys.forEach((y) => {
      arrow(R + 8, y + len / 2, 0, -1);
      arrow(L - 8, y - len / 2, 0, 1);
    });
    xs.forEach((x) => {
      arrow(x - len / 2, Tp - 8, 1, 0);
      arrow(x + len / 2, B + 8, -1, 0);
    });
  }
}
