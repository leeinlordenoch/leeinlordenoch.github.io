/**
 * Toy multi-material ground structure optimisation (plastic layout design).
 *
 * Minimise the embodied carbon of a truss chosen from a grid of candidate
 * members, subject to nodal equilibrium and material strength. Each member may
 * be steel or timber, in tension or compression. With continuous member areas
 * this is a linear programme (LP), solved in the browser with GLPK.
 *
 * Simplifications, stated on the page: no buckling, no self-weight, one load
 * case, illustrative material values, no integer variables. This is a teaching
 * model, not the formulation used in the project.
 */

import type { LP, Result } from "glpk.js";

export interface Node2 {
  x: number;
  y: number;
}

export interface Member {
  i: number;
  j: number;
  length: number;
  /** Unit vector from node i to node j */
  cx: number;
  cy: number;
}

export type MaterialKey = "steel" | "timber";

export interface Material {
  key: MaterialKey;
  label: string;
  /** Design strength in tension and compression, MPa */
  ft: number;
  fc: number;
  /** Density, kg/m³ */
  density: number;
  /** Embodied carbon factor, kgCO₂e/kg */
  carbon: number;
}

export interface Support {
  node: number;
  fixX: boolean;
  fixY: boolean;
}

export interface TrussProblem {
  nodes: Node2[];
  members: Member[];
  supports: Support[];
  /** Load node and force components, kN */
  load: { node: number; fx: number; fy: number };
  materials: Material[];
}

export interface MemberResult {
  member: number;
  material: MaterialKey;
  /** Axial force, kN, tension positive */
  force: number;
  /** Cross-sectional area, cm² */
  area: number;
}

export interface TrussSolution {
  status: "optimal" | "infeasible" | "error";
  /** Embodied carbon, kgCO₂e */
  carbon: number;
  members: MemberResult[];
}

/** The subset of GLPK constants this module needs. */
export interface GlpkConstants {
  GLP_MIN: number;
  GLP_FX: number;
  GLP_OPT: number;
  GLP_NOFEAS: number;
  GLP_INFEAS: number;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Grid of nodes with every non-overlapping connection as a candidate member. */
export function groundStructure(nx: number, ny: number, spacing = 1) {
  const nodes: Node2[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) nodes.push({ x: i * spacing, y: j * spacing });
  const members: Member[] = [];
  for (let a = 0; a < nodes.length; a++)
    for (let b = a + 1; b < nodes.length; b++) {
      const dxi = Math.round((nodes[b].x - nodes[a].x) / spacing);
      const dyi = Math.round((nodes[b].y - nodes[a].y) / spacing);
      if (gcd(dxi, dyi) !== 1) continue; // would pass through another node
      const dx = nodes[b].x - nodes[a].x;
      const dy = nodes[b].y - nodes[a].y;
      const length = Math.hypot(dx, dy);
      members.push({ i: a, j: b, length, cx: dx / length, cy: dy / length });
    }
  return { nodes, members };
}

/**
 * Carbon per unit force-length for a material at strength f:
 * ρ [kg/m³] · e [kgCO₂e/kg] · (1000 N/kN ÷ f [N/mm²]) [mm²/kN] · 1e-6 [m²/mm²].
 */
export const carbonRate = (mat: Material, f: number) => mat.density * mat.carbon * (1000 / f) * 1e-6;

/**
 * Build the LP in glpk.js JSON form.
 * Variables per member m and material k: t_m_k (tension) and c_m_k (compression), both ≥ 0.
 * Member area is t/ft + c/fc, so carbon = Σ ℓ ρ e (t/ft + c/fc).
 * Equilibrium at each free degree of freedom: Σ (t − c)·(unit vector) + load = 0.
 */
export function buildLP(p: TrussProblem, glpk: GlpkConstants): LP {
  const fixed = new Map<number, Support>();
  p.supports.forEach((s) => fixed.set(s.node, s));

  const objective: { name: string; coef: number }[] = [];
  p.members.forEach((m, mi) =>
    p.materials.forEach((mat) => {
      objective.push({ name: `t_${mi}_${mat.key}`, coef: m.length * carbonRate(mat, mat.ft) });
      objective.push({ name: `c_${mi}_${mat.key}`, coef: m.length * carbonRate(mat, mat.fc) });
    }),
  );

  const subjectTo: LP["subjectTo"] = [];
  p.nodes.forEach((_, ni) => {
    const s = fixed.get(ni);
    (["x", "y"] as const).forEach((dir) => {
      if (s && (dir === "x" ? s.fixX : s.fixY)) return;
      const vars: { name: string; coef: number }[] = [];
      p.members.forEach((m, mi) => {
        if (m.i !== ni && m.j !== ni) return;
        const sign = m.i === ni ? 1 : -1; // unit vector from this node to the other end
        const c = sign * (dir === "x" ? m.cx : m.cy);
        if (Math.abs(c) < 1e-12) return;
        p.materials.forEach((mat) => {
          vars.push({ name: `t_${mi}_${mat.key}`, coef: c });
          vars.push({ name: `c_${mi}_${mat.key}`, coef: -c });
        });
      });
      const f = p.load.node === ni ? (dir === "x" ? p.load.fx : p.load.fy) : 0;
      if (vars.length === 0 && f === 0) return;
      subjectTo.push({ name: `eq_${ni}_${dir}`, vars, bnds: { type: glpk.GLP_FX, ub: -f, lb: -f } });
    });
  });

  return {
    name: "truss",
    objective: { direction: glpk.GLP_MIN, name: "carbon", vars: objective },
    subjectTo,
  };
}

/** Convert a GLPK result into member forces, areas and materials. */
export function parseSolution(p: TrussProblem, result: Result, glpk: GlpkConstants): TrussSolution {
  const { status, z, vars } = result.result;
  if (status !== glpk.GLP_OPT) {
    return {
      status: status === glpk.GLP_NOFEAS || status === glpk.GLP_INFEAS ? "infeasible" : "error",
      carbon: 0,
      members: [],
    };
  }
  const tol = 1e-6 * Math.max(1, Math.hypot(p.load.fx, p.load.fy));
  const out: MemberResult[] = [];
  p.members.forEach((_, mi) =>
    p.materials.forEach((mat) => {
      const t = vars[`t_${mi}_${mat.key}`] ?? 0;
      const c = vars[`c_${mi}_${mat.key}`] ?? 0;
      const force = t - c;
      if (Math.abs(force) <= tol) return;
      const area = ((t * 1000) / mat.ft + (c * 1000) / mat.fc) / 100; // mm² → cm²
      out.push({ member: mi, material: mat.key, force, area });
    }),
  );
  return { status: "optimal", carbon: z, members: out };
}

/**
 * Illustrative material values. Timber's effective tension strength is set low
 * to stand in for the inefficiency of tension connections in timber.
 */
export const makeMaterials = (steelCarbon: number, timberCarbon: number): Material[] => [
  { key: "steel", label: "Steel", ft: 355, fc: 355, density: 7850, carbon: steelCarbon },
  { key: "timber", label: "Timber", ft: 6, fc: 16, density: 470, carbon: timberCarbon },
];
