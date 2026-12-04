"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { GLPK } from "glpk.js";
import {
  buildLP,
  groundStructure,
  makeMaterials,
  parseSolution,
  type Material,
  type Support,
  type TrussProblem,
  type TrussSolution,
} from "@/lib/groundStructure";
import { ink, material as matColour } from "@/lib/colors";
import { DemoButton, Slider } from "./GPDemo";

type Preset = "simply-supported" | "cantilever";
type GridId = "coarse" | "fine";

const DOMAIN = { w: 6, h: 2 }; // metres
const LOAD_KN = 100;
const grids: Record<GridId, { nx: number; ny: number; spacing: number; label: string }> = {
  coarse: { nx: 7, ny: 3, spacing: 1, label: "1.0 m grid" },
  fine: { nx: 13, ny: 5, spacing: 0.5, label: "0.5 m grid" },
};

const VW = 760;
const PADX = 48;
const PADT = 30;
const PADB = 46;

interface Results {
  mixed: TrussSolution;
  steel: TrussSolution;
  timber: TrussSolution;
}

export function TrussDemo() {
  const [gridId, setGridId] = useState<GridId>("fine");
  const [preset, setPreset] = useState<Preset>("simply-supported");
  const [loadPos, setLoadPos] = useState({ x: 3, y: 0 });
  const [steelCarbon, setSteelCarbon] = useState(1.55);
  const [timberCarbon, setTimberCarbon] = useState(0.5);
  const [results, setResults] = useState<Results | null>(null);
  const [status, setStatus] = useState<"loading" | "solving" | "ready" | "error">("loading");
  const [hover, setHover] = useState<{ member: number; x: number; y: number } | null>(null);

  const glpkRef = useRef<GLPK | null>(null);
  const requestId = useRef(0);

  const g = grids[gridId];
  const gs = useMemo(() => groundStructure(g.nx, g.ny, g.spacing), [g]);

  const nearestNode = (x: number, y: number) => {
    let best = 0;
    let bd = Infinity;
    gs.nodes.forEach((n, i) => {
      const d = (n.x - x) ** 2 + (n.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  };

  const supports: Support[] = useMemo(() => {
    if (preset === "simply-supported") {
      const left = gs.nodes.findIndex((n) => n.x === 0 && n.y === 0);
      const right = gs.nodes.findIndex((n) => Math.abs(n.x - DOMAIN.w) < 1e-9 && n.y === 0);
      return [
        { node: left, fixX: true, fixY: true },
        { node: right, fixX: false, fixY: true },
      ];
    }
    return gs.nodes.flatMap((n, i) => (n.x === 0 && (n.y === 0 || Math.abs(n.y - DOMAIN.h) < 1e-9) ? [{ node: i, fixX: true, fixY: true }] : []));
  }, [preset, gs]);

  const supportSet = useMemo(() => new Set(supports.map((s) => s.node)), [supports]);
  const loadNode = useMemo(() => nearestNode(loadPos.x, loadPos.y), [loadPos, gs]); // eslint-disable-line react-hooks/exhaustive-deps

  // load GLPK (WebAssembly in a web worker) only when the figure is used
  useEffect(() => {
    let cancelled = false;
    import("glpk.js")
      .then((m) => m.default())
      .then((glpk) => {
        if (cancelled) {
          glpk.terminate();
          return;
        }
        glpkRef.current = glpk;
        setStatus("solving");
      })
      .catch(() => setStatus("error"));
    return () => {
      cancelled = true;
      glpkRef.current?.terminate();
      glpkRef.current = null;
    };
  }, []);

  // solve whenever the problem changes (debounced for slider drags)
  useEffect(() => {
    const glpk = glpkRef.current;
    if (!glpk || supportSet.has(loadNode)) return;
    const id = ++requestId.current;
    const t = window.setTimeout(async () => {
      setStatus("solving");
      const mats = makeMaterials(steelCarbon, timberCarbon);
      const base = { nodes: gs.nodes, members: gs.members, supports, load: { node: loadNode, fx: 0, fy: -LOAD_KN } };
      const solve = async (materials: Material[]) => {
        const p: TrussProblem = { ...base, materials };
        const res = await glpk.solve(buildLP(p, glpk), { msglev: glpk.GLP_MSG_OFF, presol: true });
        return parseSolution(p, res, glpk);
      };
      try {
        const mixed = await solve(mats);
        const steel = await solve(mats.filter((m) => m.key === "steel"));
        const timber = await solve(mats.filter((m) => m.key === "timber"));
        if (id === requestId.current) {
          setResults({ mixed, steel, timber });
          setStatus("ready");
        }
      } catch {
        if (id === requestId.current) setStatus("error");
      }
    }, 90);
    return () => window.clearTimeout(t);
  }, [gs, supports, supportSet, loadNode, steelCarbon, timberCarbon, status === "loading"]); // eslint-disable-line react-hooks/exhaustive-deps

  // drawing scale
  const scale = (VW - 2 * PADX) / DOMAIN.w;
  const VH = PADT + DOMAIN.h * scale + PADB;
  const px = (x: number) => PADX + x * scale;
  const py = (y: number) => PADT + (DOMAIN.h - y) * scale;

  const mixed = results?.mixed;
  const maxForce = mixed ? Math.max(...mixed.members.map((m) => Math.abs(m.force)), 1) : 1;
  const hovered = hover && mixed ? mixed.members.find((m) => m.member === hover.member) : undefined;

  const breakdown = (sol?: TrussSolution) => {
    const out = { steel: 0, timber: 0 };
    if (!sol) return out;
    const mats = makeMaterials(steelCarbon, timberCarbon);
    sol.members.forEach((m) => {
      const mat = mats.find((k) => k.key === m.material)!;
      const len = gs.members[m.member].length;
      out[m.material] += len * mat.density * mat.carbon * m.area * 1e-4;
    });
    return out;
  };

  const counts = mixed
    ? {
        steelT: mixed.members.filter((m) => m.material === "steel" && m.force > 0).length,
        steelC: mixed.members.filter((m) => m.material === "steel" && m.force < 0).length,
        timberT: mixed.members.filter((m) => m.material === "timber" && m.force > 0).length,
        timberC: mixed.members.filter((m) => m.material === "timber" && m.force < 0).length,
      }
    : null;

  return (
    <div className="ui">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pb-3">
        <Segmented
          label="Supports"
          value={preset}
          options={[
            ["simply-supported", "Simply supported"],
            ["cantilever", "Cantilever"],
          ]}
          onChange={(v) => {
            setPreset(v);
            setLoadPos(v === "cantilever" ? { x: DOMAIN.w, y: DOMAIN.h / 2 } : { x: DOMAIN.w / 2, y: 0 });
          }}
        />
        <Segmented
          label="Ground structure"
          value={gridId}
          options={[
            ["coarse", grids.coarse.label],
            ["fine", grids.fine.label],
          ]}
          onChange={setGridId}
        />
        <span className="text-caption text-ink-3 tabular-nums">
          {gs.members.length.toLocaleString("en-GB")} candidate members
        </span>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${VW} ${VH}`}
          className="block h-auto w-full select-none"
          role="img"
          aria-label={`Optimised truss layout under a ${LOAD_KN} kN point load. ${
            counts ? `${counts.steelT + counts.steelC} steel and ${counts.timberT + counts.timberC} timber members.` : "Solving."
          }`}
          onPointerLeave={() => setHover(null)}
        >
          {/* candidate members */}
          <g stroke={ink.rule} strokeWidth={gridId === "fine" ? 0.35 : 0.6} opacity={0.9}>
            {gs.members.map((m, k) => (
              <line key={k} x1={px(gs.nodes[m.i].x)} y1={py(gs.nodes[m.i].y)} x2={px(gs.nodes[m.j].x)} y2={py(gs.nodes[m.j].y)} />
            ))}
          </g>

          {/* optimal members */}
          {mixed?.members.map((r) => {
            const m = gs.members[r.member];
            const w = 1.4 + 8 * (Math.abs(r.force) / maxForce);
            return (
              <g key={`${r.member}-${r.material}`}>
                <line
                  x1={px(gs.nodes[m.i].x)}
                  y1={py(gs.nodes[m.i].y)}
                  x2={px(gs.nodes[m.j].x)}
                  y2={py(gs.nodes[m.j].y)}
                  stroke={matColour[r.material]}
                  strokeWidth={w}
                  strokeLinecap="round"
                  opacity={status === "solving" ? 0.55 : 1}
                />
                <line
                  x1={px(gs.nodes[m.i].x)}
                  y1={py(gs.nodes[m.i].y)}
                  x2={px(gs.nodes[m.j].x)}
                  y2={py(gs.nodes[m.j].y)}
                  stroke="transparent"
                  strokeWidth={Math.max(w, 12)}
                  onPointerMove={(e) => {
                    const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
                    setHover({ member: r.member, x: e.clientX - rect.left, y: e.clientY - rect.top });
                  }}
                />
              </g>
            );
          })}

          {/* nodes: click to move the load */}
          {gs.nodes.map((n, i) => {
            const isSupport = supportSet.has(i);
            return (
              <g key={i}>
                <circle cx={px(n.x)} cy={py(n.y)} r={2.2} fill={ink[3]} />
                {!isSupport && (
                  <circle
                    cx={px(n.x)}
                    cy={py(n.y)}
                    r={10}
                    fill="transparent"
                    className="cursor-pointer"
                    onClick={() => setLoadPos({ x: n.x, y: n.y })}
                  >
                    <title>Apply the load here</title>
                  </circle>
                )}
              </g>
            );
          })}

          {/* supports */}
          {supports.map((s) => (
            <SupportGlyph key={s.node} x={px(gs.nodes[s.node].x)} y={py(gs.nodes[s.node].y)} roller={!s.fixX} wall={preset === "cantilever"} />
          ))}

          {/* load */}
          {(() => {
            const x = px(gs.nodes[loadNode].x);
            const y = py(gs.nodes[loadNode].y);
            return (
              <g>
                <line x1={x} y1={y - 40} x2={x} y2={y - 9} stroke={ink[1]} strokeWidth="1.6" />
                <path d={`M${x},${y - 3} l-5,-9 h10 z`} fill={ink[1]} />
                <text x={x + 7} y={y - 30} fontSize="12" fill={ink[1]} stroke={ink.paper} strokeWidth={4} paintOrder="stroke">
                  {LOAD_KN} kN
                </text>
              </g>
            );
          })()}
        </svg>

        {hovered && hover && (
          <div
            className="pointer-events-none absolute z-10 rounded border border-rule bg-paper/95 px-2 py-1 text-caption shadow-sm"
            style={{ left: hover.x + 12, top: Math.max(0, hover.y - 52) }}
          >
            <div className="font-medium text-ink">
              {hovered.material === "steel" ? "Steel" : "Timber"}, {hovered.force > 0 ? "tension" : "compression"}
            </div>
            <div className="tabular-nums text-ink-2">
              {Math.abs(hovered.force).toFixed(1)} kN, area {hovered.area.toFixed(1)} cm²
            </div>
          </div>
        )}

        {status === "loading" && <p className="absolute inset-x-0 top-2 text-center text-caption text-ink-3">Loading the LP solver…</p>}
        {status === "error" && (
          <p className="absolute inset-x-0 top-2 text-center text-caption text-failure">The solver could not start in this browser.</p>
        )}
        {mixed?.status === "infeasible" && (
          <p className="absolute inset-x-0 top-2 text-center text-caption text-failure">No equilibrium solution for this load position.</p>
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-1 text-caption text-ink-2">
        <span className="flex items-center gap-2">
          <span className="inline-block h-[3px] w-5 rounded" style={{ background: matColour.steel }} aria-hidden />
          Steel {counts ? `(${counts.steelT} in tension, ${counts.steelC} in compression)` : ""}
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-[3px] w-5 rounded" style={{ background: matColour.timber }} aria-hidden />
          Timber {counts ? `(${counts.timberT} in tension, ${counts.timberC} in compression)` : ""}
        </span>
        <span className="text-ink-3">Line width proportional to member force. Click a node to move the load.</span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-3">
          <Slider
            label="Steel carbon factor, kgCO₂e/kg"
            value={steelCarbon}
            min={0.4}
            max={3}
            onChange={setSteelCarbon}
          />
          <Slider
            label="Timber carbon factor, kgCO₂e/kg"
            value={timberCarbon}
            min={0.2}
            max={1.5}
            onChange={setTimberCarbon}
          />
          <div className="flex gap-2 pt-1">
            <DemoButton
              onClick={() => {
                setSteelCarbon(1.55);
                setTimberCarbon(0.5);
              }}
            >
              Reset factors
            </DemoButton>
          </div>
        </div>
        <CarbonBars
          rows={[
            { label: "Steel only", total: results?.steel.carbon, parts: breakdown(results?.steel) },
            { label: "Timber only", total: results?.timber.carbon, parts: breakdown(results?.timber) },
            { label: "Optimised mix", total: results?.mixed.carbon, parts: breakdown(results?.mixed) },
          ]}
        />
      </div>
    </div>
  );
}

function CarbonBars({ rows }: { rows: { label: string; total?: number; parts: { steel: number; timber: number } }[] }) {
  const max = Math.max(...rows.map((r) => r.total ?? 0), 1);
  return (
    <div>
      <p className="mb-2 text-caption text-ink-2">Embodied carbon of the optimal layout, kgCO₂e (toy model)</p>
      <div className="space-y-2.5">
        {rows.map((r) => {
          const ws = ((r.parts.steel / max) * 100).toFixed(2);
          const wt = ((r.parts.timber / max) * 100).toFixed(2);
          return (
            <div key={r.label} className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-2">
              <span className="text-caption text-ink-2">{r.label}</span>
              <div className="flex h-3.5 gap-[2px]" title={`${r.label}: ${r.total?.toFixed(1) ?? "–"} kgCO₂e`}>
                {r.parts.steel > 0 && (
                  <span className={`h-full ${r.parts.timber > 0 ? "" : "rounded-r-[3px]"}`} style={{ width: `${ws}%`, background: matColour.steel }} />
                )}
                {r.parts.timber > 0 && <span className="h-full rounded-r-[3px]" style={{ width: `${wt}%`, background: matColour.timber }} />}
              </div>
              <span className="text-right text-caption tabular-nums text-ink">{r.total !== undefined ? r.total.toFixed(1) : "–"}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md border border-rule bg-paper p-0.5">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`rounded-[5px] px-2.5 py-1 text-caption transition-colors sm:px-3 ${
            value === v ? "bg-ink text-paper" : "text-ink-2 hover:text-ink"
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function SupportGlyph({ x, y, roller, wall }: { x: number; y: number; roller: boolean; wall: boolean }) {
  if (wall) {
    return (
      <g stroke={ink[1]} strokeWidth="1.2" fill="none">
        <path d={`M${x - 4},${y - 9} v18`} />
        {[-8, -3, 2, 7].map((d) => (
          <path key={d} d={`M${x - 4},${y + d} l-6,5`} />
        ))}
      </g>
    );
  }
  return (
    <g stroke={ink[1]} strokeWidth="1.2" fill={ink.paper}>
      <path d={`M${x},${y + 2} l-8,13 h16 z`} />
      {roller ? (
        <>
          <circle cx={x - 5} cy={y + 19} r="2.6" />
          <circle cx={x + 5} cy={y + 19} r="2.6" />
          <path d={`M${x - 11},${y + 23} h22`} />
        </>
      ) : (
        <path d={`M${x - 11},${y + 16} h22`} />
      )}
    </g>
  );
}
