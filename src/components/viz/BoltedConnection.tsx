"use client";

import { useState } from "react";
import { accent, accentTint, ink } from "@/lib/colors";

type Param = "fy" | "d" | "d0" | "e1" | "e2";

const params: { id: Param; symbol: React.ReactNode; name: string; text: string }[] = [
  { id: "fy", symbol: <>f<sub>y</sub></>, name: "Yield strength", text: "Strength of the cold-formed steel sheet." },
  { id: "d", symbol: <>d</>, name: "Bolt diameter", text: "Nominal diameter of the bolt shank." },
  { id: "d0", symbol: <>d<sub>0</sub></>, name: "Hole diameter", text: "Diameter of the bolt hole, slightly larger than d." },
  { id: "e1", symbol: <>e<sub>1</sub></>, name: "End distance", text: "Bolt centre to the end of the sheet, along the load." },
  { id: "e2", symbol: <>e<sub>2</sub></>, name: "Edge distance", text: "Bolt centre to the side edge, across the load." },
];

/**
 * Plan view of a single-bolt lap connection in a thin steel sheet, with the
 * five input parameters of the prediction model. Hover or focus a parameter to
 * highlight it on the drawing. Not to scale.
 */
export function BoltedConnection() {
  const [active, setActive] = useState<Param | null>(null);
  const hi = (p: Param) => (active === p ? accent : ink[1]);
  const w = (p: Param) => (active === p ? 1.8 : 1);
  const mk = (p: Param) => `url(#${active === p ? "dim-arrow-hi" : "dim-arrow"})`;

  // geometry (px)
  const plate = { x0: 40, x1: 420, y0: 60, y1: 250 };
  const bolt = { x: 330, y: 120 };
  const r0 = 22; // hole radius
  const r = 18; // bolt radius

  return (
    <div className="ui grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:items-center">
      <svg viewBox="0 0 520 330" className="block h-auto w-full" role="img" aria-label="Plan view of a bolted connection in a steel sheet showing end distance e1, edge distance e2, hole diameter d0, bolt diameter d and the applied force F.">
        <defs>
          <pattern id="plate-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" stroke={active === "fy" ? accent : ink.rule} strokeWidth="1" />
          </pattern>
          <marker id="dim-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L8,4 L0,8 z" fill={ink[1]} />
          </marker>
          <marker id="dim-arrow-hi" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0,0 L8,4 L0,8 z" fill={accent} />
          </marker>
        </defs>

        {/* sheet */}
        <rect
          x={plate.x0}
          y={plate.y0}
          width={plate.x1 - plate.x0}
          height={plate.y1 - plate.y0}
          fill="url(#plate-hatch)"
          stroke={active === "fy" ? accent : ink[1]}
          strokeWidth={active === "fy" ? 1.8 : 1.2}
        />
        {/* break line on the left: the sheet continues */}
        <path d={`M${plate.x0 - 6},${plate.y0 - 6} l12,40 l-12,30 l12,40 l-12,30 l12,40 l-6,26`} fill="none" stroke={ink.paper} strokeWidth="9" />
        <path d={`M${plate.x0 - 6},${plate.y0 - 6} l12,40 l-12,30 l12,40 l-12,30 l12,40 l-6,26`} fill="none" stroke={ink[1]} strokeWidth="1" />

        {/* hole and bolt */}
        <circle cx={bolt.x} cy={bolt.y} r={r0} fill={ink.paper} stroke={hi("d0")} strokeWidth={w("d0")} strokeDasharray="4 3" />
        <circle cx={bolt.x} cy={bolt.y} r={r} fill={active === "d" ? accentTint : ink.plate} stroke={hi("d")} strokeWidth={w("d") + 0.3} />
        <path d={`M${bolt.x - 7},${bolt.y} h14 M${bolt.x},${bolt.y - 7} v14`} stroke={ink[3]} strokeWidth="0.8" />
        {/* centre lines */}
        <path d={`M${bolt.x},${plate.y0 - 18} V${plate.y1 + 10}`} stroke={ink[3]} strokeWidth="0.6" strokeDasharray="10 3 2 3" />
        <path d={`M${plate.x0 + 20},${bolt.y} H${plate.x1 + 20}`} stroke={ink[3]} strokeWidth="0.6" strokeDasharray="10 3 2 3" />

        {/* e1: bolt centre to sheet end (along load) */}
        <g stroke={hi("e1")} strokeWidth={w("e1")} fill="none">
          <path d={`M${plate.x1},${plate.y1 + 4} V${plate.y1 + 40}`} strokeWidth={0.6} stroke={ink[3]} />
          <path d={`M${bolt.x},${plate.y1 + 12} V${plate.y1 + 40}`} strokeWidth={0.6} stroke={ink[3]} />
          <line x1={bolt.x} x2={plate.x1} y1={plate.y1 + 32} y2={plate.y1 + 32} markerStart={mk("e1")} markerEnd={mk("e1")} />
        </g>
        <text x={(bolt.x + plate.x1) / 2} y={plate.y1 + 26} textAnchor="middle" fontSize="15" fill={hi("e1")} fontFamily="var(--font-serif)" fontStyle="italic">
          e<tspan fontSize="10" dy="3">1</tspan>
        </text>

        {/* e2: bolt centre to side edge (across load) */}
        <g stroke={hi("e2")} strokeWidth={w("e2")} fill="none">
          <path d={`M${plate.x1 + 4},${plate.y0} H${plate.x1 + 46}`} strokeWidth={0.6} stroke={ink[3]} />
          <line x1={plate.x1 + 38} x2={plate.x1 + 38} y1={plate.y0} y2={bolt.y} markerStart={mk("e2")} markerEnd={mk("e2")} />
        </g>
        <text x={plate.x1 + 46} y={(plate.y0 + bolt.y) / 2 + 5} fontSize="15" fill={hi("e2")} fontFamily="var(--font-serif)" fontStyle="italic">
          e<tspan fontSize="10" dy="3">2</tspan>
        </text>

        {/* d0 and d leaders */}
        <path d={`M${bolt.x - r0 * 0.7},${bolt.y + r0 * 0.7} L${bolt.x - 70},${bolt.y + 70} H${bolt.x - 100}`} stroke={hi("d0")} strokeWidth={0.9} fill="none" />
        <text x={bolt.x - 104} y={bolt.y + 74} textAnchor="end" fontSize="15" fill={hi("d0")} fontFamily="var(--font-serif)" fontStyle="italic">
          d<tspan fontSize="10" dy="3">0</tspan>
        </text>
        <path d={`M${bolt.x - r * 0.6},${bolt.y - r * 0.8} L${bolt.x - 60},${bolt.y - 50} H${bolt.x - 90}`} stroke={hi("d")} strokeWidth={0.9} fill="none" />
        <text x={bolt.x - 94} y={bolt.y - 46} textAnchor="end" fontSize="15" fill={hi("d")} fontFamily="var(--font-serif)" fontStyle="italic">
          d
        </text>

        {/* material callout */}
        <text x={plate.x0 + 26} y={plate.y1 - 16} fontSize="15" fill={hi("fy")} fontFamily="var(--font-serif)" fontStyle="italic">
          f<tspan fontSize="10" dy="3">y</tspan>
        </text>

        {/* applied force */}
        <g stroke={ink[1]} fill={ink[1]}>
          <line x1={plate.x0 + 110} x2={plate.x0 + 20} y1={bolt.y} y2={bolt.y} strokeWidth="1.6" />
          <path d={`M${plate.x0 + 14},${bolt.y} l10,-5 v10 z`} stroke="none" />
        </g>
        <text x={plate.x0 + 64} y={bolt.y - 10} textAnchor="middle" fontSize="15" fill={ink[1]} fontFamily="var(--font-serif)" fontStyle="italic">
          F
        </text>
        <text x={plate.x0 + 4} y={plate.y0 - 14} fontSize="11" fill={ink[3]}>
          Plan view, not to scale
        </text>
      </svg>

      <ul className="space-y-1" aria-label="Model input parameters">
        {params.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onMouseEnter={() => setActive(p.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(p.id)}
              onBlur={() => setActive(null)}
              className={`grid w-full grid-cols-[2.5rem_1fr] gap-2 rounded-md px-2 py-1.5 text-left transition-colors ${
                active === p.id ? "bg-accent-tint" : "hover:bg-plate"
              }`}
            >
              <span className="font-serif text-body italic text-ink">{p.symbol}</span>
              <span>
                <span className="block text-ui text-ink">{p.name}</span>
                <span className="block text-caption text-ink-2">{p.text}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
