import { accent, failure, ink } from "@/lib/colors";
import { gaussian, linspace, rng } from "@/lib/math";

/* -------------------------------------------------------------------------- */
/* Failure modes of a bolted connection in thin sheet (conceptual sketches)    */
/* -------------------------------------------------------------------------- */

export function FailureModes() {
  const modes: { title: string; text: string; draw: React.ReactNode }[] = [
    {
      title: "Bearing",
      text: "The hole elongates as the bolt crushes the sheet ahead of it.",
      draw: (
        <>
          <Sheet />
          <path d="M88,28 h18 a12,12 0 0 1 0,24 h-18 a12,12 0 0 1 0,-24 z" fill={ink.paper} stroke={failure} strokeWidth="1.4" />
          <circle cx="106" cy="40" r="10" fill={ink.plate} stroke={ink[1]} />
          <path d="M122,32 q4,8 0,16" fill="none" stroke={failure} strokeWidth="1.2" />
        </>
      ),
    },
    {
      title: "End tear-out",
      text: "The sheet between the hole and the end shears out along two planes.",
      draw: (
        <>
          <Sheet />
          <circle cx="100" cy="40" r="12" fill={ink.paper} stroke={ink[1]} />
          <circle cx="100" cy="40" r="10" fill={ink.plate} stroke={ink[1]} />
          <path d="M100,28 H146 M100,52 H146" stroke={failure} strokeWidth="1.6" strokeDasharray="4 2" />
        </>
      ),
    },
    {
      title: "Net-section fracture",
      text: "The reduced section through the hole fractures across the width.",
      draw: (
        <>
          <Sheet />
          <circle cx="100" cy="40" r="12" fill={ink.paper} stroke={ink[1]} />
          <circle cx="100" cy="40" r="10" fill={ink.plate} stroke={ink[1]} />
          <path d="M100,6 l-3,7 l4,6 l-2,9 M100,52 l3,7 l-4,6 l2,9" fill="none" stroke={failure} strokeWidth="1.6" />
        </>
      ),
    },
    {
      title: "Bolt shear",
      text: "The bolt shank shears at the interface between the two sheets.",
      draw: (
        <>
          <rect x="20" y="30" width="126" height="8" fill={ink.plate} stroke={ink[1]} />
          <rect x="6" y="40" width="126" height="8" fill={ink.plate} stroke={ink[1]} />
          <rect x="74" y="16" width="14" height="23" fill={ink.paper} stroke={ink[1]} />
          <rect x="70" y="39" width="14" height="23" fill={ink.paper} stroke={ink[1]} />
          <path d="M66,39 H94" stroke={failure} strokeWidth="1.6" />
        </>
      ),
    },
  ];
  return (
    <div className="ui grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-4">
      {modes.map((m) => (
        <figure key={m.title}>
          <svg viewBox="0 0 160 80" className="block h-auto w-full" role="img" aria-label={`${m.title}: ${m.text}`}>
            {m.draw}
          </svg>
          <figcaption className="mt-2">
            <span className="block text-ui font-medium text-ink">{m.title}</span>
            <span className="block text-caption text-ink-2">{m.text}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function Sheet() {
  return (
    <>
      <rect x="6" y="6" width="140" height="68" fill={ink.plate} stroke={ink[1]} />
      <path d="M30,40 H10" stroke={ink[2]} strokeWidth="1.3" />
      <path d="M6,40 l7,-3.5 v7 z" fill={ink[2]} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Parameter-space coverage of a sparse dataset (synthetic)                    */
/* -------------------------------------------------------------------------- */

function convexHull(pts: [number, number][]) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: [number, number][] = [];
  for (const q of p.reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

export function CoverageScatter() {
  const rand = rng(23);
  // synthetic sample: clustered around common detailing choices, sparse elsewhere
  const pts: [number, number][] = [];
  const clusters = [
    { x: 1.6, y: 1.4, n: 11, s: 0.18 },
    { x: 2.3, y: 1.6, n: 9, s: 0.22 },
    { x: 1.9, y: 2.4, n: 6, s: 0.25 },
    { x: 3.0, y: 1.9, n: 4, s: 0.2 },
  ];
  clusters.forEach((c) => {
    for (let i = 0; i < c.n; i++) pts.push([c.x + c.s * gaussian(rand), c.y + c.s * gaussian(rand)]);
  });
  const hull = convexHull(pts);
  const W = 520;
  const H = 330;
  const m = { l: 52, r: 16, t: 16, b: 46 };
  const xr = [0.8, 4.4];
  const yr = [0.8, 3.4];
  const sx = (x: number) => m.l + ((x - xr[0]) / (xr[1] - xr[0])) * (W - m.l - m.r);
  const sy = (y: number) => H - m.b - ((y - yr[0]) / (yr[1] - yr[0])) * (H - m.t - m.b);
  const qIn: [number, number] = [2.1, 1.85];
  const qOut: [number, number] = [3.9, 2.9];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ui mx-auto block h-auto w-full max-w-[600px]" role="img" aria-label="Scatter plot of synthetic test data in the plane of end distance ratio and edge distance ratio, with the convex hull of the data and two query points: one inside the hull and one outside.">
      {[1, 1.5, 2, 2.5, 3].map((t) => (
        <g key={`y${t}`}>
          <line x1={m.l} x2={W - m.r} y1={sy(t)} y2={sy(t)} stroke={ink.rule} />
          <text x={m.l - 8} y={sy(t) + 4} fontSize="11" textAnchor="end" fill={ink[3]}>
            {t}
          </text>
        </g>
      ))}
      {[1, 2, 3, 4].map((t) => (
        <text key={`x${t}`} x={sx(t)} y={H - m.b + 17} fontSize="11" textAnchor="middle" fill={ink[3]}>
          {t}
        </text>
      ))}
      <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} stroke={ink.ruleStrong} />
      <text x={(m.l + W - m.r) / 2} y={H - 10} fontSize="12" textAnchor="middle" fill={ink[2]}>
        End distance ratio e₁/d₀
      </text>
      <text x={14} y={(m.t + H - m.b) / 2} fontSize="12" textAnchor="middle" fill={ink[2]} transform={`rotate(-90 14 ${(m.t + H - m.b) / 2})`}>
        Edge distance ratio e₂/d₀
      </text>

      <path d={hull.map((p, i) => `${i ? "L" : "M"}${sx(p[0])},${sy(p[1])}`).join("") + "Z"} fill="rgba(39,86,168,0.06)" stroke={accent} strokeWidth="1" strokeDasharray="4 3" />
      <text x={sx(3.45)} y={sy(1.2)} fontSize="11" fill={accent}>
        Convex hull of the
      </text>
      <text x={sx(3.45)} y={sy(1.2) + 14} fontSize="11" fill={accent}>
        training inputs
      </text>
      {pts.map((p, i) => (
        <circle key={i} cx={sx(p[0])} cy={sy(p[1])} r="4" fill={ink.paper} stroke={ink[1]} strokeWidth="1.3">
          <title>{`e₁/d₀ = ${p[0].toFixed(2)}, e₂/d₀ = ${p[1].toFixed(2)} (synthetic)`}</title>
        </circle>
      ))}
      {[
        { q: qIn, label: "Interpolation" },
        { q: qOut, label: "Extrapolation" },
      ].map(({ q, label }) => (
        <g key={label}>
          <path d={`M${sx(q[0]) - 6},${sy(q[1])} h12 M${sx(q[0])},${sy(q[1]) - 6} v12`} stroke={label === "Extrapolation" ? failure : ink[1]} strokeWidth="2" />
          <text
            x={sx(q[0]) + (label === "Extrapolation" ? -10 : 10)}
            y={sy(q[1]) + (label === "Extrapolation" ? 4 : -8)}
            textAnchor={label === "Extrapolation" ? "end" : "start"}
            fontSize="11"
            fontWeight="600"
            fill={label === "Extrapolation" ? failure : ink[1]}
            stroke="#ffffff"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Socketed H-pile splice (schematic; connector detail intentionally omitted)  */
/* -------------------------------------------------------------------------- */

export function PileConnectorSchematic() {
  return (
    <svg viewBox="0 0 520 380" className="ui mx-auto block h-auto w-full max-w-[540px]" role="img" aria-label="Schematic elevation of a socketed steel H-pile spliced by a connector. The lower segment sits in a grouted rock socket; the connector joins it to the upper segment; axial load, shear and moment act at the pile head.">
      <defs>
        <pattern id="rock" width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M0,12 L12,0 M-3,3 L3,-3 M9,15 L15,9" stroke={ink.ruleStrong} strokeWidth="0.8" />
        </pattern>
        <pattern id="soil" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="0.9" fill={ink.ruleStrong} />
          <circle cx="8" cy="7" r="0.7" fill={ink.ruleStrong} />
        </pattern>
        <pattern id="connector" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={accent} strokeWidth="1.2" />
        </pattern>
      </defs>
      {/* ground */}
      <rect x="0" y="70" width="520" height="160" fill="url(#soil)" />
      <rect x="0" y="230" width="520" height="150" fill="url(#rock)" />
      <line x1="0" x2="520" y1="70" y2="70" stroke={ink[1]} />
      <line x1="0" x2="520" y1="230" y2="230" stroke={ink[2]} strokeDasharray="6 3" />
      <text x="12" y="88" fontSize="11" fill={ink[3]}>Soil</text>
      <text x="12" y="248" fontSize="11" fill={ink[3]}>Rock</text>
      {/* socket */}
      <rect x="226" y="230" width="68" height="140" fill={ink.plate} stroke={ink[2]} />
      <text x="304" y="350" fontSize="11" fill={ink[3]}>Grouted socket</text>
      {/* pile: flanges as two lines, web as centre line */}
      {[
        [30, 160],
        [210, 365],
      ].map(([y0, y1]) => (
        <g key={y0} stroke={ink[1]}>
          <rect x="244" y={y0} width="32" height={y1 - y0} fill={ink.paper} strokeWidth="1.2" />
          <line x1="260" x2="260" y1={y0} y2={y1} strokeWidth="0.8" strokeDasharray="8 3" stroke={ink[3]} />
        </g>
      ))}
      {/* connector zone */}
      <rect x="236" y="160" width="48" height="50" fill="url(#connector)" stroke={accent} strokeWidth="1.4" />
      <path d="M284,185 H330" stroke={accent} />
      <text x="336" y="182" fontSize="12" fill={accent}>Weldless connector</text>
      <text x="336" y="197" fontSize="11" fill={ink[3]}>Detail not shown</text>
      <text x="160" y="104" fontSize="11" fill={ink[2]} textAnchor="end">Upper segment</text>
      <path d="M164,100 H240" stroke={ink[3]} strokeWidth="0.7" />
      <text x="160" y="284" fontSize="11" fill={ink[2]} textAnchor="end">Lower segment</text>
      <path d="M164,280 H240" stroke={ink[3]} strokeWidth="0.7" />
      {/* actions at the pile head */}
      <g stroke={ink[1]} fill={ink[1]}>
        <line x1="260" x2="260" y1="0" y2="22" strokeWidth="1.6" />
        <path d="M260,28 l-5,-9 h10 z" stroke="none" />
        <line x1="200" x2="236" y1="40" y2="40" strokeWidth="1.6" />
        <path d="M242,40 l-9,-5 v10 z" stroke="none" />
        <path d="M300,48 a22,22 0 0 0 0,-36" fill="none" strokeWidth="1.4" />
        <path d="M300,12 l-8,1 l5,7 z" stroke="none" />
      </g>
      <text x="268" y="14" fontSize="13" fill={ink[1]} fontFamily="var(--font-serif)" fontStyle="italic">N</text>
      <text x="196" y="34" fontSize="13" fill={ink[1]} fontFamily="var(--font-serif)" fontStyle="italic" textAnchor="end">V</text>
      <text x="326" y="34" fontSize="13" fill={ink[1]} fontFamily="var(--font-serif)" fontStyle="italic">M</text>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Thermal desorption spectrum with two trap populations (illustrative)        */
/* -------------------------------------------------------------------------- */

export function TdsSchematic() {
  const R = 8.314;
  const phi = 10 / 60; // K/s
  const nu = 1e5;
  const traps = [
    { E: 50e3, frac: 0.62, label: "Trap type 1 (lower binding energy)" },
    { E: 72e3, frac: 0.38, label: "Trap type 2 (higher binding energy)" },
  ];
  const Ts = linspace(300, 700, 401);
  const dt = (Ts[1] - Ts[0]) / phi;
  const curves = traps.map((tr) => {
    let th = 1;
    return Ts.map((T) => {
      const rate = nu * Math.exp(-tr.E / (R * T)) * th;
      th = Math.max(0, th - rate * dt);
      return rate * tr.frac;
    });
  });
  const total = Ts.map((_, i) => curves[0][i] + curves[1][i]);
  const max = Math.max(...total);
  const W = 560;
  const H = 300;
  const m = { l: 48, r: 16, t: 16, b: 46 };
  const sx = (T: number) => m.l + ((T - 300) / 400) * (W - m.l - m.r);
  const sy = (v: number) => H - m.b - (v / (max * 1.1)) * (H - m.t - m.b);
  const path = (arr: number[]) => arr.map((v, i) => `${i ? "L" : "M"}${sx(Ts[i]).toFixed(1)},${sy(v).toFixed(1)}`).join("");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="ui mx-auto block h-auto w-full max-w-[640px]" role="img" aria-label="Illustrative thermal desorption spectrum: hydrogen desorption rate against temperature, showing two peaks from two trap populations and their sum.">
      {[300, 400, 500, 600, 700].map((t) => (
        <text key={t} x={sx(t)} y={H - m.b + 17} fontSize="11" textAnchor="middle" fill={ink[3]}>
          {t}
        </text>
      ))}
      <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} stroke={ink.ruleStrong} />
      <line x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} stroke={ink.ruleStrong} />
      <text x={(m.l + W - m.r) / 2} y={H - 10} fontSize="12" textAnchor="middle" fill={ink[2]}>
        Temperature, K (constant heating rate)
      </text>
      <text x={16} y={(m.t + H - m.b) / 2} fontSize="12" textAnchor="middle" fill={ink[2]} transform={`rotate(-90 16 ${(m.t + H - m.b) / 2})`}>
        Desorption rate (arbitrary units)
      </text>
      <path d={`${path(curves[0])}L${sx(700)},${sy(0)}L${sx(300)},${sy(0)}Z`} fill="#d3e0f1" />
      <path d={`${path(curves[1])}L${sx(700)},${sy(0)}L${sx(300)},${sy(0)}Z`} fill="#b1c8e6" />
      <path d={path(total)} fill="none" stroke={accent} strokeWidth="2" />
      {traps.map((tr, k) => {
        const i = curves[k].indexOf(Math.max(...curves[k]));
        return (
          <text key={tr.label} x={sx(Ts[i]) + (k ? 10 : -10)} y={sy(curves[k][i]) - 10} fontSize="11" fill={ink[2]} textAnchor={k ? "start" : "end"}>
            {k ? "Trap type 2" : "Trap type 1"}
          </text>
        );
      })}
      <text x={sx(566)} y={sy(max * 0.4)} fontSize="11" fill={accent}>
        Total desorption flux
      </text>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Homepage thumbnails, one per project                                        */
/* -------------------------------------------------------------------------- */

export function Thumbnail({ id }: { id: "gp" | "bolt" | "truss" | "pile" | "interviews" | "tds" }) {
  const box = { viewBox: "0 0 200 130", className: "block h-auto w-full", "aria-hidden": true } as const;
  switch (id) {
    case "gp":
      return (
        <svg {...box}>
          <path d="M10 96 C 40 86, 60 50, 90 52 S 130 44, 150 50 L190 34 L190 92 L150 84 C 130 78, 110 74, 90 74 S 40 112, 10 116 Z" fill="#e6edf8" />
          <path d="M10 106 C 40 98, 60 62, 90 63 S 130 60, 150 67 L190 63" fill="none" stroke={accent} strokeWidth="2" />
          {[
            [22, 104],
            [40, 94],
            [55, 76],
            [70, 66],
            [88, 61],
            [104, 64],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="3.2" fill={ink.paper} stroke={ink[1]} strokeWidth="1.2" />
          ))}
          <line x1="10" x2="190" y1="98" y2="98" stroke={failure} strokeDasharray="5 3" strokeWidth="1.2" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...box}>
          <rect x="16" y="22" width="150" height="86" fill={ink.plate} stroke={ink[1]} />
          <circle cx="124" cy="52" r="15" fill={ink.paper} stroke={ink[1]} strokeDasharray="3 2" />
          <circle cx="124" cy="52" r="11.5" fill="#e6edf8" stroke={accent} strokeWidth="1.4" />
          <path d="M124 116 H166 M124 112 V120 M166 112 V120" stroke={ink[2]} />
          <path d="M176 22 V52 M172 22 H180 M172 52 H180" stroke={ink[2]} />
          <path d="M70 52 H26" stroke={ink[1]} strokeWidth="1.5" />
          <path d="M22 52 l8 -4 v8 z" fill={ink[1]} />
        </svg>
      );
    case "truss":
      return (
        <svg {...box} strokeLinecap="round">
          <path d="M14 104 L186 104" stroke="#2a5c9e" strokeWidth="2.4" />
          <path d="M14 104 L57 40 L100 26 L143 40 L186 104" stroke="#b07a2a" strokeWidth="4" fill="none" />
          <path d="M57 40 L57 104 M100 26 L100 104 M143 40 L143 104" stroke="#2a5c9e" strokeWidth="1.4" />
          <path d="M57 40 L100 104 L143 40" stroke="#b07a2a" strokeWidth="2.2" fill="none" />
          <path d="M14 106 l-7 11 h14 z M186 106 l-7 11 h14 z" fill={ink.paper} stroke={ink[1]} />
        </svg>
      );
    case "pile":
      return (
        <svg {...box}>
          <rect x="0" y="80" width="200" height="50" fill={ink.plate} />
          <line x1="0" x2="200" y1="80" y2="80" stroke={ink[2]} strokeDasharray="5 3" />
          <rect x="88" y="6" width="24" height="52" fill={ink.paper} stroke={ink[1]} />
          <rect x="82" y="56" width="36" height="30" fill="#e6edf8" stroke={accent} strokeWidth="1.4" />
          <rect x="88" y="84" width="24" height="44" fill={ink.paper} stroke={ink[1]} />
        </svg>
      );
    case "interviews":
      return (
        <svg {...box}>
          {Array.from({ length: 11 }, (_, i) => {
            const a = (2 * Math.PI * i) / 11 - Math.PI / 2;
            const x = 100 + 46 * Math.cos(a);
            const y = 65 + 46 * Math.sin(a);
            return (
              <g key={i}>
                <line x1="100" y1="65" x2={x} y2={y} stroke={ink.rule} />
                <circle cx={x} cy={y} r="5" fill={ink.paper} stroke={ink[2]} strokeWidth="1.3" />
              </g>
            );
          })}
          <circle cx="100" cy="65" r="9" fill={accent} />
        </svg>
      );
    case "tds":
      return (
        <svg {...box}>
          <line x1="12" x2="190" y1="112" y2="112" stroke={ink.ruleStrong} />
          <path d="M12 111 C 40 110, 52 30, 66 30 S 84 98, 100 96 C 116 94, 124 58, 136 58 S 158 108, 190 111" fill="none" stroke={accent} strokeWidth="2" />
        </svg>
      );
  }
}
