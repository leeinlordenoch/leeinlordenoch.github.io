import { accent, accentTint, failure, failureTint, ink, material } from "@/lib/colors";

/**
 * A numbered process diagram: horizontal on wide screens, vertical on narrow
 * ones. Used for every workflow figure. Each step can carry a small glyph.
 */
export interface Step {
  title: string;
  text?: string;
  glyph?: GlyphId;
}

export function StepDiagram({ steps }: { steps: Step[] }) {
  return (
    <ol
      className="ui grid grid-cols-1 gap-y-5 md:gap-x-0 md:[grid-template-columns:repeat(var(--steps),minmax(0,1fr))]"
      style={{ "--steps": steps.length } as React.CSSProperties}
    >
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-4 md:block md:pr-6">
          {/* connector */}
          {i < steps.length - 1 && (
            <>
              <span aria-hidden className="absolute left-[27px] top-[60px] bottom-[-20px] w-px bg-rule-strong md:hidden" />
              <span aria-hidden className="absolute left-[64px] right-[10px] top-[28px] hidden h-px bg-rule-strong md:block" />
              <span
                aria-hidden
                className="absolute right-[8px] top-[24.5px] hidden h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-rule-strong md:block"
              />
            </>
          )}
          <div className="relative z-[1] flex h-14 w-14 shrink-0 items-center justify-center rounded-md border border-rule bg-paper">
            {s.glyph ? <Glyph id={s.glyph} /> : <span className="text-ui text-ink-2">{i + 1}</span>}
          </div>
          <div className="md:mt-3">
            <p className="text-caption text-ink-3 tabular-nums">Step {i + 1}</p>
            <p className="text-ui font-medium leading-snug text-ink">{s.title}</p>
            {s.text && <p className="mt-1 text-caption text-ink-2">{s.text}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export type GlyphId =
  | "data"
  | "surrogate"
  | "band"
  | "reliability"
  | "decision"
  | "grid"
  | "formulation"
  | "solve"
  | "truss"
  | "contour"
  | "test"
  | "geometry"
  | "material"
  | "mesh"
  | "bc"
  | "review"
  | "framework"
  | "interviews"
  | "evaluate";

/** 40 × 40 line glyphs drawn in the figure palette. */
export function Glyph({ id }: { id: GlyphId }) {
  const common = { width: 40, height: 40, viewBox: "0 0 40 40", "aria-hidden": true, fill: "none" } as const;
  switch (id) {
    case "data":
      return (
        <svg {...common}>
          {[
            [8, 28],
            [13, 22],
            [17, 25],
            [22, 16],
            [27, 18],
            [32, 11],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="2.2" fill={ink.paper} stroke={ink[1]} strokeWidth="1.3" />
          ))}
        </svg>
      );
    case "surrogate":
      return (
        <svg {...common}>
          <path d="M5 30 C 14 26, 18 16, 24 15 S 32 10, 36 8" stroke={accent} strokeWidth="2" />
          {[
            [9, 28],
            [17, 21],
            [25, 15],
            [32, 10],
          ].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill={ink.paper} stroke={ink[1]} strokeWidth="1.2" />
          ))}
        </svg>
      );
    case "band":
      return (
        <svg {...common}>
          <path d="M5 26 C 14 22, 18 13, 24 12 S 32 6, 36 3 L36 17 C 32 18, 28 20, 24 20 S 14 30, 5 32 Z" fill={accentTint} />
          <path d="M5 29 C 14 26, 18 16, 24 16 S 32 12, 36 10" stroke={accent} strokeWidth="2" />
        </svg>
      );
    case "reliability":
      return (
        <svg {...common}>
          <path d="M3 33 C 9 33, 11 12, 15 12 S 21 33, 27 33" stroke={failure} strokeWidth="1.5" />
          <path d="M13 33 C 19 33, 22 8, 26 8 S 33 33, 38 33" stroke={accent} strokeWidth="1.5" />
          <path d="M17.5 33 C 18.5 30, 19.5 27, 20.5 25.5 C 21.5 27, 22 30, 23 33 Z" fill={failureTint} stroke="none" />
          <line x1="2" x2="38" y1="33.5" y2="33.5" stroke={ink[3]} />
        </svg>
      );
    case "decision":
      return (
        <svg {...common} fontFamily="var(--font-serif)" fontStyle="italic">
          <text x="2" y="25" fontSize="13" fill={ink[1]}>
            R
          </text>
          <text x="10.5" y="28" fontSize="7" fill={ink[1]}>
            d
          </text>
          <text x="20" y="24" fontSize="11" fill={accent} textAnchor="middle" fontStyle="normal">
            ≥
          </text>
          <text x="25" y="25" fontSize="13" fill={ink[1]}>
            E
          </text>
          <text x="33.5" y="28" fontSize="7" fill={ink[1]}>
            d
          </text>
        </svg>
      );
    case "grid":
      return (
        <svg {...common} stroke={ink[3]} strokeWidth="0.7">
          {[6, 20, 34].map((x) => [8, 20, 32].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.4" fill={ink[2]} stroke="none" />))}
          <path d="M6 8 L34 32 M6 32 L34 8 M6 8 H34 M6 20 H34 M6 32 H34 M6 8 V32 M20 8 V32 M34 8 V32 M6 8 L20 32 M20 8 L34 32 M6 32 L20 8 M20 32 L34 8 M6 20 L20 8 M6 20 L20 32 M20 20 L34 8 M20 20 L34 32" />
        </svg>
      );
    case "formulation":
      return (
        <svg {...common}>
          <text x="5" y="17" fontSize="10" fill={ink[1]} fontFamily="var(--font-serif)" fontStyle="italic">
            min c
          </text>
          <text x="31" y="12" fontSize="6" fill={ink[1]} fontFamily="var(--font-serif)">
            T
          </text>
          <text x="5" y="31" fontSize="10" fill={ink[1]} fontFamily="var(--font-serif)" fontStyle="italic">
            Bq = f
          </text>
        </svg>
      );
    case "solve":
      return (
        <svg {...common} stroke={ink[2]} strokeWidth="1.2">
          <path d="M20 7 L11 19 M20 7 L29 19 M11 19 L6 31 M11 19 L16 31 M29 19 L34 31" />
          <circle cx="20" cy="7" r="2.4" fill={ink.paper} />
          <circle cx="11" cy="19" r="2.4" fill={ink.paper} />
          <circle cx="29" cy="19" r="2.4" fill={ink.paper} />
          <circle cx="6" cy="31" r="2.4" fill={ink.paper} />
          <circle cx="16" cy="31" r="2.4" fill={accent} stroke={accent} />
          <circle cx="34" cy="31" r="2.4" fill={ink.paper} />
        </svg>
      );
    case "truss":
      return (
        <svg {...common} strokeLinecap="round">
          <path d="M4 30 L36 30" stroke={material.steel} strokeWidth="2" />
          <path d="M4 30 L20 12 L36 30" stroke={material.timber} strokeWidth="3" />
          <path d="M20 12 L20 30" stroke={material.steel} strokeWidth="1.4" />
        </svg>
      );
    case "contour":
      return (
        <svg {...common}>
          {["#edf2f9", "#b1c8e6", "#5f8ac6", "#255193"].map((c, i) => (
            <rect key={c} x={4 + i * 8} y="12" width="8" height="16" fill={c} />
          ))}
          <rect x="4" y="12" width="32" height="16" fill="none" stroke={ink[1]} strokeWidth="1" />
          <path d="M4 10 V30" stroke={ink[1]} strokeWidth="2" />
          <path d="M36 30 v5" stroke={ink[1]} />
          <path d="M36 37 l-2.5 -4 h5 z" fill={ink[1]} />
        </svg>
      );
    case "test":
      return (
        <svg {...common} stroke={ink[1]} strokeWidth="1.2">
          <path d="M5 26 H35" strokeWidth="3" stroke={material.timber} />
          <path d="M8 27 l-3 6 h6 z M32 27 l-3 6 h6 z" fill={ink.paper} />
          <path d="M20 8 V22" />
          <path d="M20 24 l-3 -5 h6 z" fill={ink[1]} />
        </svg>
      );
    case "geometry":
      return (
        <svg {...common} stroke={ink[1]} strokeWidth="1.3">
          <path d="M10 6 H30 M10 34 H30 M20 6 V34" strokeWidth="2.2" />
          <rect x="13" y="16" width="14" height="8" fill={accentTint} stroke={accent} />
        </svg>
      );
    case "material":
      return (
        <svg {...common} stroke={ink[1]} strokeWidth="1.2">
          <path d="M6 34 V6 M6 34 H36" stroke={ink[3]} />
          <path d="M6 34 L15 14 C 18 10, 26 9, 35 8" stroke={accent} strokeWidth="1.8" />
        </svg>
      );
    case "mesh":
      return (
        <svg {...common} stroke={ink[2]} strokeWidth="0.8">
          <path d="M5 8 H35 M5 16 H35 M5 24 H35 M5 32 H35 M5 8 V32 M12.5 8 V32 M20 8 V32 M27.5 8 V32 M35 8 V32 M5 8 L12.5 16 M12.5 8 L20 16 M20 8 L27.5 16 M27.5 8 L35 16 M5 16 L12.5 24 M12.5 16 L20 24 M20 16 L27.5 24 M27.5 16 L35 24 M5 24 L12.5 32 M12.5 24 L20 32 M20 24 L27.5 32 M27.5 24 L35 32" />
        </svg>
      );
    case "bc":
      return (
        <svg {...common} stroke={ink[1]} strokeWidth="1.2">
          <rect x="10" y="10" width="20" height="16" fill={ink.plate} />
          <path d="M14 27 l-4 6 h8 z M26 27 l-4 6 h8 z" fill={ink.paper} />
          <path d="M20 2 V8" />
          <path d="M20 9.5 l-2.5 -4 h5 z" fill={ink[1]} />
        </svg>
      );
    case "review":
      return (
        <svg {...common} stroke={ink[2]} strokeWidth="1.2">
          <rect x="8" y="5" width="18" height="24" fill={ink.paper} />
          <rect x="14" y="10" width="18" height="24" fill={ink.paper} />
          <path d="M18 16 H28 M18 21 H28 M18 26 H24" />
        </svg>
      );
    case "framework":
      return (
        <svg {...common} stroke={ink[2]} strokeWidth="1.1">
          <rect x="5" y="6" width="30" height="28" fill={ink.paper} />
          <path d="M5 15 H35 M5 24 H35 M15 6 V34" />
          <circle cx="25" cy="10.5" r="1.8" fill={accent} stroke="none" />
          <circle cx="25" cy="29" r="1.8" fill={accent} stroke="none" />
        </svg>
      );
    case "interviews":
      return (
        <svg {...common}>
          {Array.from({ length: 11 }, (_, i) => {
            const a = (2 * Math.PI * i) / 11 - Math.PI / 2;
            return <circle key={i} cx={20 + 14 * Math.cos(a)} cy={20 + 14 * Math.sin(a)} r="2" fill={ink[2]} />;
          })}
          <circle cx="20" cy="20" r="3.2" fill={accent} />
        </svg>
      );
    case "evaluate":
      return (
        <svg {...common} stroke={ink[2]} strokeWidth="1.2">
          <circle cx="17" cy="17" r="9" fill={ink.paper} />
          <path d="M24 24 L33 33" strokeWidth="2" />
          <path d="M13 17 l3 3 l6 -6" stroke={accent} strokeWidth="1.6" />
        </svg>
      );
  }
}
