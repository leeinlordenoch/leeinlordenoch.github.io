/**
 * Shared registry of numerical, statistical and research methods.
 *
 * Projects refer to methods by id (see `methods: [...]` in each project file).
 * The Skills section builds its methods index from this list, so a method
 * added here and referenced by a project appears there automatically.
 */

export type MethodCategory =
  | "Statistical learning"
  | "Uncertainty and reliability"
  | "Optimisation"
  | "Simulation and numerical modelling"
  | "Research methods";

export interface Method {
  name: string;
  category: MethodCategory;
  /** One line, written for a technical reader who may not be a structural engineer. */
  description: string;
}

export const methods = {
  "gp-regression": {
    name: "Gaussian process regression",
    category: "Statistical learning",
    description:
      "Bayesian non-parametric regression that returns a predictive mean and variance at every input.",
  },
  "surrogate-modelling": {
    name: "Surrogate modelling",
    category: "Statistical learning",
    description:
      "Fast statistical approximations that stand in for expensive simulations or physical tests.",
  },
  regression: {
    name: "Regression modelling",
    category: "Statistical learning",
    description: "Supervised models mapping geometric and material inputs to structural response.",
  },
  "data-preprocessing": {
    name: "Data preprocessing and exploratory analysis",
    category: "Statistical learning",
    description:
      "Cleaning, normalising and exploring sparse experimental datasets before modelling.",
  },
  "model-validation": {
    name: "Model validation and generalisation",
    category: "Statistical learning",
    description:
      "Testing predictive performance on data not used in training, including beyond the training range.",
  },
  "quantile-prediction": {
    name: "Quantile prediction",
    category: "Uncertainty and reliability",
    description:
      "Predicting lower quantiles of resistance rather than the mean, as design values require.",
  },
  "uncertainty-quantification": {
    name: "Uncertainty quantification",
    category: "Uncertainty and reliability",
    description:
      "Characterising data, parameter and model uncertainty and propagating it to predictions.",
  },
  calibration: {
    name: "Probabilistic calibration",
    category: "Uncertainty and reliability",
    description:
      "Checking that a stated prediction interval contains the observed fraction of outcomes.",
  },
  "structural-reliability": {
    name: "Structural reliability analysis",
    category: "Uncertainty and reliability",
    description:
      "Limit-state functions, probability of failure and the reliability index β.",
  },
  milp: {
    name: "Mixed-integer linear programming",
    category: "Optimisation",
    description:
      "Linear optimisation with discrete decisions, here member existence and material choice.",
  },
  nlp: {
    name: "Nonlinear programming",
    category: "Optimisation",
    description: "Continuous optimisation with nonlinear objectives or constraints.",
  },
  "layout-optimisation": {
    name: "Ground structure layout optimisation",
    category: "Optimisation",
    description:
      "Selecting an optimal subset of members from a dense grid of candidate bars.",
  },
  "sensitivity-analysis": {
    name: "Sensitivity analysis",
    category: "Optimisation",
    description: "Measuring how optimal solutions change with input parameters.",
  },
  fea: {
    name: "Finite element analysis",
    category: "Simulation and numerical modelling",
    description:
      "Discretised numerical models of stress, deformation and load transfer in components.",
  },
  "limit-state-verification": {
    name: "Limit state verification",
    category: "Simulation and numerical modelling",
    description:
      "Checking numerical results against serviceability and ultimate limit state criteria.",
  },
  "diffusion-modelling": {
    name: "Diffusion–trapping modelling",
    category: "Simulation and numerical modelling",
    description:
      "Numerical solution of coupled transport equations with equilibrium trapping terms.",
  },
  "experimental-validation": {
    name: "Validation against experiments",
    category: "Simulation and numerical modelling",
    description: "Comparing numerical predictions with laboratory measurements.",
  },
  "literature-review": {
    name: "Scoping literature review",
    category: "Research methods",
    description: "Systematic mapping of an emerging research field and its assessment tools.",
  },
  interviews: {
    name: "Semi-structured interviews",
    category: "Research methods",
    description: "Qualitative data collection with practitioners and researchers.",
  },
} as const satisfies Record<string, Method>;

export type MethodId = keyof typeof methods;

export const methodCategories: MethodCategory[] = [
  "Statistical learning",
  "Uncertainty and reliability",
  "Optimisation",
  "Simulation and numerical modelling",
  "Research methods",
];
