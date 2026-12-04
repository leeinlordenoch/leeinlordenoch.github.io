/**
 * Plate with a circular hole under remote loading: the Kirsch (1898) closed-form
 * elasticity solution, evaluated on a structured "O-grid" mesh so it can be drawn
 * like finite element output. Used by the homepage figure.
 *
 * Units are non-dimensional: hole radius a = 1, remote stress magnitude σ₀ = 1.
 * Plane stress with Poisson's ratio ν = 0.3.
 */

export interface RemoteLoad {
  /** Principal remote stress (tension positive), in units of σ₀. */
  S: number;
  /** Direction of the principal stress, radians from the x axis. */
  phi: number;
}

export type LoadCaseId = "uniaxial" | "biaxial" | "shear";

export const loadCases: Record<LoadCaseId, { label: string; loads: RemoteLoad[]; description: string }> = {
  uniaxial: {
    label: "Uniaxial tension",
    loads: [{ S: 1, phi: 0 }],
    description: "Remote tension σ₀ along x",
  },
  biaxial: {
    label: "Equal biaxial",
    loads: [
      { S: 1, phi: 0 },
      { S: 1, phi: Math.PI / 2 },
    ],
    description: "Remote tension σ₀ along x and y",
  },
  shear: {
    label: "Pure shear",
    loads: [
      { S: 1, phi: Math.PI / 4 },
      { S: -1, phi: (3 * Math.PI) / 4 },
    ],
    description: "Remote shear stress τ = σ₀",
  },
};

const NU = 0.3;
const KAPPA = (3 - NU) / (1 + NU); // plane stress
const MU = 1 / (2 * (1 + NU)); // shear modulus with E = 1

export interface NodalField {
  /** Polar stress components and displacements at each node. */
  srr: Float64Array;
  stt: Float64Array;
  srt: Float64Array;
  ur: Float64Array;
  ut: Float64Array;
}

export interface Mesh {
  /** Undeformed node coordinates, interleaved x,y. */
  xy: Float64Array;
  /** Polar coordinates of each node. */
  r: Float64Array;
  theta: Float64Array;
  /** Triangles as node index triples. */
  tris: Uint32Array;
  /** Node indices on the hole boundary, in order. */
  hole: number[];
  /** Node indices on the outer boundary, in order. */
  outer: number[];
  width: number;
  height: number;
  nTheta: number;
  nR: number;
}

/**
 * Structured mesh between a circle of radius 1 and a W × H rectangle.
 * Rays from the centre are subdivided with a geometric grading so elements are
 * small near the hole, where the stress gradient is steep.
 */
export function buildMesh(width = 10, height = 6.4, nTheta = 96, nR = 20, grading = 1.12): Mesh {
  const n = nTheta * (nR + 1);
  const xy = new Float64Array(n * 2);
  const r = new Float64Array(n);
  const theta = new Float64Array(n);

  // geometric spacing in s ∈ [0, 1]
  const steps: number[] = [0];
  let acc = 0;
  let h = 1;
  for (let i = 0; i < nR; i++) {
    acc += h;
    steps.push(acc);
    h *= grading;
  }
  const s = steps.map((v) => v / acc);

  // Outer nodes spaced evenly along the rectangle perimeter, with the four
  // corners included exactly; each ray runs from the hole to one outer node.
  const hw = width / 2;
  const hh = height / 2;
  const corners: [number, number][] = [
    [hw, 0],
    [hw, hh],
    [-hw, hh],
    [-hw, -hh],
    [hw, -hh],
    [hw, 0],
  ];
  const segLen = corners.slice(1).map((p, k) => Math.hypot(p[0] - corners[k][0], p[1] - corners[k][1]));
  const perim = segLen.reduce((a, b) => a + b, 0);
  let counts = segLen.map((l) => Math.max(1, Math.round((l / perim) * nTheta)));
  const diff = nTheta - counts.reduce((a, b) => a + b, 0);
  counts = counts.map((c, k) => (k === 1 || k === 3 ? c + Math.trunc(diff / 2) + (k === 1 ? diff % 2 : 0) : c));
  const outerPts: [number, number][] = [];
  counts.forEach((cnt, k) => {
    const [x0, y0] = corners[k];
    const [x1, y1] = corners[k + 1];
    for (let q = 0; q < cnt; q++) outerPts.push([x0 + ((x1 - x0) * q) / cnt, y0 + ((y1 - y0) * q) / cnt]);
  });

  for (let j = 0; j < nTheta; j++) {
    const [ox, oy] = outerPts[j];
    const t = Math.atan2(oy, ox);
    const c = Math.cos(t);
    const sn = Math.sin(t);
    const R = Math.hypot(ox, oy);
    for (let i = 0; i <= nR; i++) {
      const k = j * (nR + 1) + i;
      const rad = 1 + (R - 1) * s[i];
      xy[2 * k] = rad * c;
      xy[2 * k + 1] = rad * sn;
      r[k] = rad;
      theta[k] = t;
    }
  }

  const tris = new Uint32Array(nTheta * nR * 6);
  let p = 0;
  for (let j = 0; j < nTheta; j++) {
    const jn = (j + 1) % nTheta;
    for (let i = 0; i < nR; i++) {
      const a = j * (nR + 1) + i;
      const b = j * (nR + 1) + i + 1;
      const c2 = jn * (nR + 1) + i + 1;
      const d = jn * (nR + 1) + i;
      // alternate the diagonal for a less directional pattern
      if ((i + j) % 2 === 0) {
        tris.set([a, b, c2, a, c2, d], p);
      } else {
        tris.set([a, b, d, b, c2, d], p);
      }
      p += 6;
    }
  }

  const hole = Array.from({ length: nTheta }, (_, j) => j * (nR + 1));
  const outer = Array.from({ length: nTheta }, (_, j) => j * (nR + 1) + nR);
  return { xy, r, theta, tris, hole, outer, width, height, nTheta, nR };
}

/** Kirsch solution for one remote principal stress, superposed over the load list. */
export function evaluateField(mesh: Mesh, loads: RemoteLoad[]): NodalField {
  const n = mesh.r.length;
  const f: NodalField = {
    srr: new Float64Array(n),
    stt: new Float64Array(n),
    srt: new Float64Array(n),
    ur: new Float64Array(n),
    ut: new Float64Array(n),
  };
  for (let k = 0; k < n; k++) {
    const r = mesh.r[k];
    const a2 = 1 / (r * r);
    const a4 = a2 * a2;
    for (const { S, phi } of loads) {
      const t2 = 2 * (mesh.theta[k] - phi);
      const c2 = Math.cos(t2);
      const s2 = Math.sin(t2);
      f.srr[k] += (S / 2) * (1 - a2) + (S / 2) * (1 - 4 * a2 + 3 * a4) * c2;
      f.stt[k] += (S / 2) * (1 + a2) - (S / 2) * (1 + 3 * a4) * c2;
      f.srt[k] += -(S / 2) * (1 + 2 * a2 - 3 * a4) * s2;
      f.ur[k] +=
        (S / (8 * MU * r)) * ((KAPPA - 1) * r * r + 2 + 2 * (r * r + (1 + KAPPA) - 1 / (r * r)) * c2);
      f.ut[k] += -(S / (8 * MU * r)) * 2 * (r * r + (KAPPA - 1) + 1 / (r * r)) * s2;
    }
  }
  return f;
}

/** Plane-stress von Mises stress from polar components. */
export function vonMises(srr: number, stt: number, srt: number) {
  return Math.sqrt(srr * srr - srr * stt + stt * stt + 3 * srt * srt);
}

/** Linear blend of two fields; valid physically because the problem is linear. */
export function blendFields(a: NodalField, b: NodalField, t: number, out: NodalField) {
  const keys = ["srr", "stt", "srt", "ur", "ut"] as const;
  for (const key of keys) {
    const A = a[key];
    const B = b[key];
    const O = out[key];
    for (let k = 0; k < A.length; k++) O[k] = A[k] + (B[k] - A[k]) * t;
  }
}

export function emptyField(n: number): NodalField {
  return {
    srr: new Float64Array(n),
    stt: new Float64Array(n),
    srt: new Float64Array(n),
    ur: new Float64Array(n),
    ut: new Float64Array(n),
  };
}

/** Maximum displacement magnitude of a field, used to scale the deformed plot. */
export function maxDisplacement(f: NodalField) {
  let m = 0;
  for (let k = 0; k < f.ur.length; k++) m = Math.max(m, Math.hypot(f.ur[k], f.ut[k]));
  return m;
}
