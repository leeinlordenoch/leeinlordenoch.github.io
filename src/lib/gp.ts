/**
 * Minimal one-dimensional Gaussian process regression with a squared-exponential
 * kernel, written out in full so the maths on the project pages and the code
 * behind the interactive figures match. Suitable for tens of points.
 */

export interface GPHyper {
  /** Length scale ℓ */
  lengthScale: number;
  /** Signal standard deviation s */
  signal: number;
  /** Observation noise standard deviation σₙ */
  noise: number;
}

export interface GPPosterior {
  mean: number[];
  /** Latent function variance */
  varF: number[];
  /** Predictive variance of a new observation (latent + noise) */
  varY: number[];
  logMarginal: number;
}

const kernel = (x1: number, x2: number, h: GPHyper) =>
  h.signal * h.signal * Math.exp(-((x1 - x2) ** 2) / (2 * h.lengthScale * h.lengthScale));

/** In-place Cholesky factorisation of a symmetric positive definite matrix (row-major). */
function cholesky(A: Float64Array, n: number): boolean {
  for (let j = 0; j < n; j++) {
    let s = A[j * n + j];
    for (let k = 0; k < j; k++) s -= A[j * n + k] * A[j * n + k];
    if (s <= 0) return false;
    const d = Math.sqrt(s);
    A[j * n + j] = d;
    for (let i = j + 1; i < n; i++) {
      let t = A[i * n + j];
      for (let k = 0; k < j; k++) t -= A[i * n + k] * A[j * n + k];
      A[i * n + j] = t / d;
    }
    for (let k = j + 1; k < n; k++) A[j * n + k] = 0;
  }
  return true;
}

function forward(L: Float64Array, n: number, b: number[]) {
  const x = new Array<number>(n);
  for (let i = 0; i < n; i++) {
    let s = b[i];
    for (let k = 0; k < i; k++) s -= L[i * n + k] * x[k];
    x[i] = s / L[i * n + i];
  }
  return x;
}

function backward(L: Float64Array, n: number, b: number[]) {
  const x = new Array<number>(n);
  for (let i = n - 1; i >= 0; i--) {
    let s = b[i];
    for (let k = i + 1; k < n; k++) s -= L[k * n + i] * x[k];
    x[i] = s / L[i * n + i];
  }
  return x;
}

/**
 * Posterior predictive mean and variance at `xs`.
 * The prior mean is the sample mean of y, so far from the data the prediction
 * reverts to that value and the variance returns to the prior variance s².
 */
export function gpPredict(X: number[], Y: number[], xs: number[], h: GPHyper): GPPosterior | null {
  const n = X.length;
  const priorMean = n ? Y.reduce((a, b) => a + b, 0) / n : 0;
  if (n === 0) {
    return {
      mean: xs.map(() => priorMean),
      varF: xs.map(() => h.signal ** 2),
      varY: xs.map(() => h.signal ** 2 + h.noise ** 2),
      logMarginal: 0,
    };
  }
  const K = new Float64Array(n * n);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) K[i * n + j] = kernel(X[i], X[j], h) + (i === j ? h.noise ** 2 + 1e-9 : 0);
  if (!cholesky(K, n)) return null;
  const yc = Y.map((y) => y - priorMean);
  const alpha = backward(K, n, forward(K, n, yc));

  let logDet = 0;
  for (let i = 0; i < n; i++) logDet += Math.log(K[i * n + i]);
  const fit = yc.reduce((acc, y, i) => acc + y * alpha[i], 0);
  const logMarginal = -0.5 * fit - logDet - 0.5 * n * Math.log(2 * Math.PI);

  const mean: number[] = [];
  const varF: number[] = [];
  const varY: number[] = [];
  for (const x of xs) {
    const ks = X.map((xi) => kernel(x, xi, h));
    let m = priorMean;
    for (let i = 0; i < n; i++) m += ks[i] * alpha[i];
    const v = forward(K, n, ks);
    let vf = h.signal ** 2;
    for (let i = 0; i < n; i++) vf -= v[i] * v[i];
    vf = Math.max(vf, 1e-12);
    mean.push(m);
    varF.push(vf);
    varY.push(vf + h.noise ** 2);
  }
  return { mean, varF, varY, logMarginal };
}

/**
 * Type-II maximum likelihood by grid search over (ℓ, s, σₙ).
 * A grid is crude but robust and fast at this size, and it never returns a
 * degenerate optimum the way an unguarded gradient method can.
 */
export function fitHyperparameters(
  X: number[],
  Y: number[],
  bounds: { length: [number, number]; noise: [number, number] },
): GPHyper | null {
  if (X.length < 2) return null;
  const mean = Y.reduce((a, b) => a + b, 0) / Y.length;
  const sd = Math.sqrt(Y.reduce((a, y) => a + (y - mean) ** 2, 0) / Y.length) || 1;
  const logspace = (a: number, b: number, n: number) =>
    Array.from({ length: n }, (_, i) => Math.exp(Math.log(a) + ((Math.log(b) - Math.log(a)) * i) / (n - 1)));
  let best: GPHyper | null = null;
  let bestL = -Infinity;
  for (const lengthScale of logspace(bounds.length[0], bounds.length[1], 28))
    for (const signal of logspace(sd * 0.3, sd * 4, 12))
      for (const noise of logspace(bounds.noise[0], bounds.noise[1], 14)) {
        const h = { lengthScale, signal, noise };
        const post = gpPredict(X, Y, [], h);
        if (post && post.logMarginal > bestL) {
          bestL = post.logMarginal;
          best = h;
        }
      }
  return best;
}
