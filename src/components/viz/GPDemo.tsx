"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { fitHyperparameters, gpPredict, type GPHyper } from "@/lib/gp";
import { clamp, formatProbability, gaussian, linspace, normCdf, normPdf, rng } from "@/lib/math";
import { accent, accentTint, failure, failureTint, ink } from "@/lib/colors";

type ScenarioId = "reliability" | "extrapolation";

interface Scenario {
  x: [number, number];
  y: [number, number];
  xLabel: string;
  yLabel: string;
  truth: (x: number) => number;
  noise: number;
  initialX: number[];
  seed: number;
  hyper: GPHyper;
  lengthBounds: [number, number];
  noiseBounds: [number, number];
  demand?: number;
  probe: number;
  xTicks: number[];
  yTicks: number[];
}

const softMin = (a: number, b: number, k: number) => -k * Math.log(Math.exp(-a / k) + Math.exp(-b / k));

/** Both scenarios use synthetic data generated from a known function plus noise. */
const scenarios: Record<ScenarioId, Scenario> = {
  reliability: {
    x: [0, 10],
    y: [2, 10],
    xLabel: "Design parameter x (synthetic)",
    yLabel: "Resistance R",
    truth: (x) => 6 + 1.1 * Math.sin(0.75 * x) + 0.12 * x,
    noise: 0.3,
    initialX: [0.7, 1.5, 2.2, 3.0, 3.5, 4.3, 5.1, 5.9],
    seed: 11,
    hyper: { lengthScale: 1.3, signal: 1.2, noise: 0.3 },
    lengthBounds: [0.3, 6],
    noiseBounds: [0.05, 1.2],
    demand: 4.6,
    probe: 8.2,
    xTicks: [0, 2, 4, 6, 8, 10],
    yTicks: [2, 4, 6, 8, 10],
  },
  extrapolation: {
    x: [1, 5],
    y: [0, 2.4],
    xLabel: "End distance ratio e₁/d₀ (synthetic)",
    yLabel: "Normalised resistance",
    // linear rise (tear-out) until a plateau (bearing), then a gentle decline at large ratios
    truth: (x) => softMin(0.55 * x, 1.52, 0.06) - 0.025 * Math.max(0, x - 3.5) ** 2,
    noise: 0.05,
    initialX: [1.2, 1.45, 1.65, 1.85, 2.05, 2.3, 2.5, 2.75, 3.0],
    seed: 5,
    hyper: { lengthScale: 0.55, signal: 0.5, noise: 0.05 },
    lengthBounds: [0.1, 3],
    noiseBounds: [0.01, 0.4],
    probe: 4.3,
    xTicks: [1, 2, 3, 4, 5],
    yTicks: [0, 0.5, 1, 1.5, 2],
  },
};

// SVG layout: the drawing is sized to its container so text stays at 11–12 px
const M = { l: 52, r: 16, t: 16, b: 52 };

function makeData(s: Scenario) {
  const rand = rng(s.seed);
  return { X: [...s.initialX], Y: s.initialX.map((x) => s.truth(x) + s.noise * gaussian(rand)) };
}

export function GPDemo({ scenario }: { scenario: ScenarioId }) {
  const s = scenarios[scenario];
  const withDemand = s.demand !== undefined;
  const uid = useId();

  const [data, setData] = useState(() => makeData(s));
  const [hyper, setHyper] = useState<GPHyper>(s.hyper);
  const [probeX, setProbeX] = useState(s.probe);
  const [demand, setDemand] = useState(s.demand ?? 0);
  const [showTruth, setShowTruth] = useState(false);
  const [fitNote, setFitNote] = useState<string | null>(null);
  const dragging = useRef<"demand" | null>(null);
  const moved = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [VW, setVW] = useState(760);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVW(Math.max(320, Math.min(860, Math.round(el.clientWidth)))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const narrow = VW < 560;
  const VH = narrow ? 320 : 390;
  const STRIP = narrow ? 76 : 118; // width of the predictive-density strip

  const plotR = VW - M.r - (withDemand ? STRIP + 14 : 0);
  const sx = (x: number) => M.l + ((x - s.x[0]) / (s.x[1] - s.x[0])) * (plotR - M.l);
  const sy = (y: number) => VH - M.b - ((y - s.y[0]) / (s.y[1] - s.y[0])) * (VH - M.b - M.t);
  const ix = (px: number) => s.x[0] + ((px - M.l) / (plotR - M.l)) * (s.x[1] - s.x[0]);
  const iy = (py: number) => s.y[0] + ((VH - M.b - py) / (VH - M.b - M.t)) * (s.y[1] - s.y[0]);

  const grid = useMemo(() => linspace(s.x[0], s.x[1], 161), [s]);
  const post = useMemo(() => gpPredict(data.X, data.Y, grid, hyper), [data, grid, hyper]);
  const at = useMemo(() => gpPredict(data.X, data.Y, [probeX], hyper), [data, probeX, hyper]);

  const mu = at?.mean[0] ?? 0;
  const sd = Math.sqrt(at?.varY[0] ?? 1);
  const q05 = mu - 1.645 * sd;
  const pf = normCdf((demand - mu) / sd);
  const beta = (mu - demand) / sd;
  const xMin = data.X.length ? Math.min(...data.X) : NaN;
  const xMax = data.X.length ? Math.max(...data.X) : NaN;
  const outside = !(probeX >= xMin && probeX <= xMax);

  const toSvg = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const pt = new DOMPoint(e.clientX, e.clientY);
    const m = svg.getScreenCTM();
    if (!m) return null;
    return pt.matrixTransform(m.inverse());
  };

  const inPlot = (p: DOMPoint) => p.x >= M.l && p.x <= plotR && p.y >= M.t && p.y <= VH - M.b;
  const nearDemand = (p: DOMPoint) => withDemand && Math.abs(p.y - sy(demand)) < 9 && p.x >= M.l && p.x <= VW - M.r;

  const onPointerDown = (e: React.PointerEvent) => {
    const p = toSvg(e);
    if (!p) return;
    moved.current = false;
    if (nearDemand(p)) {
      dragging.current = "demand";
      (e.target as Element).setPointerCapture?.(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const p = toSvg(e);
    if (!p) return;
    if (dragging.current === "demand") {
      moved.current = true;
      setDemand(clamp(iy(p.y), s.y[0], s.y[1]));
      return;
    }
    if (inPlot(p)) setProbeX(clamp(ix(p.x), s.x[0], s.x[1]));
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const p = toSvg(e);
    const wasDragging = dragging.current;
    dragging.current = null;
    if (!p || wasDragging || moved.current) return;
    if (inPlot(p) && data.X.length < 40) {
      setData((d) => ({ X: [...d.X, ix(p.x)], Y: [...d.Y, iy(p.y)] }));
      setFitNote(null);
    }
  };

  const fit = () => {
    const h = fitHyperparameters(data.X, data.Y, { length: s.lengthBounds, noise: s.noiseBounds });
    if (h) {
      setHyper(h);
      const lml = gpPredict(data.X, data.Y, [], h)?.logMarginal ?? 0;
      setFitNote(`Log marginal likelihood ${lml.toFixed(2)}`);
    }
  };

  // paths
  const meanPath = post ? grid.map((x, i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(post.mean[i]).toFixed(1)}`).join("") : "";
  const bandPath = post
    ? grid.map((x, i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(post.mean[i] + 1.96 * Math.sqrt(post.varY[i])).toFixed(1)}`).join("") +
      grid
        .slice()
        .reverse()
        .map((x, k) => {
          const i = grid.length - 1 - k;
          return `L${sx(x).toFixed(1)},${sy(post.mean[i] - 1.96 * Math.sqrt(post.varY[i])).toFixed(1)}`;
        })
        .join("") +
      "Z"
    : "";
  const q05Path = post ? grid.map((x, i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(post.mean[i] - 1.645 * Math.sqrt(post.varY[i])).toFixed(1)}`).join("") : "";
  const truthPath = grid.map((x, i) => `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(s.truth(x)).toFixed(1)}`).join("");

  // predictive density strip
  const stripX0 = VW - M.r - STRIP;
  const ys = linspace(s.y[0], s.y[1], 120);
  const pdfMax = normPdf(0) / sd;
  const wOf = (y: number) => ((normPdf((y - mu) / sd) / sd) / pdfMax) * (STRIP - 16);
  const densityPath = ys.map((y, i) => `${i ? "L" : "M"}${(stripX0 + wOf(y)).toFixed(1)},${sy(y).toFixed(1)}`).join("");
  const tailYs = ys.filter((y) => y <= demand);
  const tailPath =
    tailYs.length > 1
      ? `M${stripX0},${sy(tailYs[0])}` +
        tailYs.map((y) => `L${(stripX0 + wOf(y)).toFixed(1)},${sy(y).toFixed(1)}`).join("") +
        `L${(stripX0 + wOf(demand)).toFixed(1)},${sy(demand).toFixed(1)}L${stripX0},${sy(demand).toFixed(1)}Z`
      : "";

  const clipId = `${uid}-clip`;
  const hatchId = `${uid}-hatch`;

  return (
    <div className="ui" ref={wrapRef}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${VW} ${VH}`}
        className="block h-auto w-full select-none"
        style={{ touchAction: "pan-y" }}
        role="img"
        aria-label={`Gaussian process regression on synthetic data, ${data.X.length} points. Mean prediction with 95% interval${withDemand ? ", 5% quantile and a load effect line" : ""}. At x = ${probeX.toFixed(2)}, mean ${mu.toFixed(2)}, standard deviation ${sd.toFixed(2)}.`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={M.l} y={M.t} width={plotR - M.l} height={VH - M.b - M.t} />
          </clipPath>
          <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke={ink.rule} strokeWidth="2" />
          </pattern>
        </defs>

        {/* extrapolation regions */}
        {data.X.length > 0 && (
          <g clipPath={`url(#${clipId})`}>
            <rect x={M.l} y={M.t} width={Math.max(0, sx(xMin) - M.l)} height={VH - M.b - M.t} fill={`url(#${hatchId})`} opacity={0.7} />
            <rect x={sx(xMax)} y={M.t} width={Math.max(0, plotR - sx(xMax))} height={VH - M.b - M.t} fill={`url(#${hatchId})`} opacity={0.7} />
            {plotR - sx(xMax) > 90 && (
              <text x={sx(xMax) + 8} y={M.t + 14} fontSize="11" fill={ink[3]}>
                Outside training data
              </text>
            )}
          </g>
        )}

        {/* grid and axes */}
        {s.yTicks.map((t) => (
          <g key={`y${t}`}>
            <line x1={M.l} x2={plotR} y1={sy(t)} y2={sy(t)} stroke={ink.rule} strokeWidth="1" />
            <text x={M.l - 8} y={sy(t) + 4} fontSize="11" textAnchor="end" fill={ink[3]}>
              {t}
            </text>
          </g>
        ))}
        {s.xTicks.filter((_, i) => !narrow || i % 2 === 0 || s.xTicks.length <= 5).map((t) => (
          <text key={`x${t}`} x={sx(t)} y={VH - M.b + 17} fontSize="11" textAnchor="middle" fill={ink[3]}>
            {t}
          </text>
        ))}
        <line x1={M.l} x2={plotR} y1={VH - M.b} y2={VH - M.b} stroke={ink.ruleStrong} />
        <text x={(M.l + plotR) / 2} y={VH - 12} fontSize="12" textAnchor="middle" fill={ink[2]}>
          {s.xLabel}
        </text>
        <text x={14} y={(M.t + VH - M.b) / 2} fontSize="12" textAnchor="middle" fill={ink[2]} transform={`rotate(-90 14 ${(M.t + VH - M.b) / 2})`}>
          {s.yLabel}
        </text>

        <g clipPath={`url(#${clipId})`}>
          <path d={bandPath} fill={accentTint} opacity={0.95} />
          {withDemand && <path d={q05Path} fill="none" stroke={ink[2]} strokeWidth="1.5" strokeDasharray="5 4" />}
          {showTruth && <path d={truthPath} fill="none" stroke={ink[1]} strokeWidth="1.25" strokeDasharray="1.5 3.5" strokeLinecap="round" />}
          <path d={meanPath} fill="none" stroke={accent} strokeWidth="2" />
          {/* probe */}
          <line x1={sx(probeX)} x2={sx(probeX)} y1={M.t} y2={VH - M.b} stroke={ink[3]} strokeWidth="1" />
          <circle cx={sx(probeX)} cy={sy(mu)} r="4" fill={accent} stroke={ink.paper} strokeWidth="2" />
        </g>

        {/* load effect line */}
        {withDemand && (
          <g>
            <line x1={M.l} x2={VW - M.r} y1={sy(demand)} y2={sy(demand)} stroke={failure} strokeWidth="1.5" strokeDasharray="6 4" />
            <rect x={M.l} y={sy(demand) - 9} width={VW - M.r - M.l} height={18} fill="transparent" style={{ cursor: "ns-resize" }} />
            <text x={M.l + 6} y={sy(demand) - 6} fontSize="11" fill={failure}>
              Load effect E (drag)
            </text>
          </g>
        )}

        {/* data */}
        {data.X.map((x, i) => (
          <circle key={i} cx={sx(x)} cy={sy(data.Y[i])} r="4.5" fill={ink.paper} stroke={ink[1]} strokeWidth="1.5" />
        ))}

        {/* predictive density at the probe */}
        {withDemand && (
          <g>
            <line x1={stripX0} x2={stripX0} y1={M.t} y2={VH - M.b} stroke={ink.ruleStrong} />
            {tailPath && <path d={tailPath} fill={failureTint} />}
            <path d={densityPath} fill="none" stroke={accent} strokeWidth="1.5" />
            <line x1={stripX0} x2={stripX0 + wOf(mu)} y1={sy(mu)} y2={sy(mu)} stroke={accent} strokeWidth="1" />
            <text x={stripX0 + STRIP / 2} y={VH - M.b + 17} fontSize="11" textAnchor="middle" fill={ink[3]}>
              {narrow ? "p(R | x)" : `p(R | x = ${probeX.toFixed(1)})`}
            </text>
          </g>
        )}
      </svg>

      {/* legend */}
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-caption text-ink-2">
        <li className="flex items-center gap-2">
          <svg width="22" height="10" aria-hidden>
            <line x1="0" x2="22" y1="5" y2="5" stroke={accent} strokeWidth="2" />
          </svg>
          Mean prediction
        </li>
        <li className="flex items-center gap-2">
          <span className="inline-block h-2.5 w-5 rounded-[2px]" style={{ background: accentTint }} aria-hidden />
          95% predictive interval
        </li>
        {withDemand && (
          <li className="flex items-center gap-2">
            <svg width="22" height="10" aria-hidden>
              <line x1="0" x2="22" y1="5" y2="5" stroke={ink[2]} strokeWidth="1.5" strokeDasharray="5 4" />
            </svg>
            5% quantile (characteristic value)
          </li>
        )}
        <li className="flex items-center gap-2">
          <svg width="12" height="12" aria-hidden>
            <circle cx="6" cy="6" r="4" fill={ink.paper} stroke={ink[1]} strokeWidth="1.5" />
          </svg>
          Training data
        </li>
        {showTruth && (
          <li className="flex items-center gap-2">
            <svg width="22" height="10" aria-hidden>
              <line x1="0" x2="22" y1="5" y2="5" stroke={ink[1]} strokeWidth="1.25" strokeDasharray="1.5 3.5" strokeLinecap="round" />
            </svg>
            True function
          </li>
        )}
      </ul>

      {/* readout */}
      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-rule pt-3 text-ui sm:grid-cols-4" aria-live="polite">
        <Readout label={`Mean at x = ${probeX.toFixed(2)}`} value={mu.toFixed(2)} />
        <Readout label="Predictive std. dev." value={sd.toFixed(2)} />
        {withDemand ? (
          <>
            <Readout label="P(R < E)" value={formatProbability(pf)} emphasis={pf > 0.01} />
            <Readout label="Reliability index β" value={Number.isFinite(beta) ? beta.toFixed(2) : "–"} />
          </>
        ) : (
          <>
            <Readout label="95% interval width" value={(2 * 1.96 * sd).toFixed(2)} />
            <Readout label="Position" value={outside ? "Extrapolating" : "Within data range"} />
          </>
        )}
      </dl>
      {withDemand && (
        <p className="mt-2 text-caption text-ink-2">
          Mean check {mu > demand ? "passes" : "fails"} (mean {mu > demand ? ">" : "≤"} E). Characteristic check{" "}
          {q05 > demand ? "passes" : "fails"} (5% quantile {q05.toFixed(2)} {q05 > demand ? ">" : "≤"} E).
        </p>
      )}

      {/* controls */}
      <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        <Slider
          label="Length scale ℓ"
          value={hyper.lengthScale}
          min={s.lengthBounds[0]}
          max={s.lengthBounds[1]}
          log
          onChange={(v) => {
            setHyper((h) => ({ ...h, lengthScale: v }));
            setFitNote(null);
          }}
        />
        <Slider
          label="Noise σₙ"
          value={hyper.noise}
          min={s.noiseBounds[0]}
          max={s.noiseBounds[1]}
          log
          onChange={(v) => {
            setHyper((h) => ({ ...h, noise: v }));
            setFitNote(null);
          }}
        />
        <Slider label="Probe x" value={probeX} min={s.x[0]} max={s.x[1]} onChange={setProbeX} />
        {withDemand && <Slider label="Load effect E" value={demand} min={s.y[0]} max={s.y[1]} onChange={setDemand} />}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <DemoButton onClick={fit} primary>
          Fit hyperparameters
        </DemoButton>
        <DemoButton
          onClick={() => {
            setData((d) => ({ X: d.X.slice(0, -1), Y: d.Y.slice(0, -1) }));
            setFitNote(null);
          }}
          disabled={data.X.length === 0}
        >
          Remove last point
        </DemoButton>
        <DemoButton
          onClick={() => {
            setData(makeData(s));
            setHyper(s.hyper);
            setProbeX(s.probe);
            setDemand(s.demand ?? 0);
            setFitNote(null);
          }}
        >
          Reset
        </DemoButton>
        <label className="ml-1 inline-flex cursor-pointer items-center gap-2 text-caption text-ink-2">
          <input type="checkbox" checked={showTruth} onChange={(e) => setShowTruth(e.target.checked)} className="accent-[var(--color-accent)]" />
          Show true function
        </label>
        {fitNote && <span className="text-caption text-ink-3">{fitNote}</span>}
      </div>
      <p className="mt-3 text-caption text-ink-3">
        Move the pointer over the plot to probe, click to add a data point{withDemand ? ", drag the red line to change the load effect" : ""}.
      </p>
    </div>
  );
}

function Readout({ label, value, emphasis }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div>
      <dt className="text-caption text-ink-3">{label}</dt>
      <dd className={`tabular-nums ${emphasis ? "text-failure" : "text-ink"}`}>{value}</dd>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  log,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  log?: boolean;
  step?: number;
  format?: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  const toPos = (v: number) => (log ? (Math.log(v) - Math.log(min)) / (Math.log(max) - Math.log(min)) : (v - min) / (max - min));
  const fromPos = (p: number) => (log ? Math.exp(Math.log(min) + p * (Math.log(max) - Math.log(min))) : min + p * (max - min));
  const pos = toPos(clamp(value, min, max));
  return (
    <div>
      <div className="flex items-baseline justify-between text-caption">
        <label htmlFor={id} className="text-ink-2">
          {label}
        </label>
        <span className="tabular-nums text-ink">{format ? format(value) : value.toFixed(2)}</span>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={0}
        max={1000}
        step={step ? (step / (max - min)) * 1000 : 1}
        value={Math.round(pos * 1000)}
        onChange={(e) => onChange(fromPos(Number(e.target.value) / 1000))}
      />
    </div>
  );
}

export function DemoButton({
  children,
  onClick,
  primary,
  disabled,
  pressed,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
  disabled?: boolean;
  pressed?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`rounded-md border px-3 py-1.5 text-caption transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        primary || pressed
          ? "border-ink bg-ink text-paper hover:bg-accent-deep"
          : "border-rule-strong bg-paper text-ink hover:border-ink"
      }`}
    >
      {children}
    </button>
  );
}
