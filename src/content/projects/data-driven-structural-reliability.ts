import type { Project } from "@/lib/types";

const project: Project = {
  slug: "data-driven-structural-reliability",
  order: 1,
  tier: "featured",
  title: "Data-driven structural design and reliability",
  categories: ["Machine learning", "Structural engineering", "Uncertainty quantification"],
  summary:
    "Quantifying how far machine learning predictions can be trusted when they are used to design structures, by combining probabilistic surrogate models with structural reliability theory.",
  context: "PhD research, University of Cambridge",
  period: "2024 – present",
  supervisors: ["Dr Jurgen Becque"],
  status: "In progress",
  thumbnail: "gp",
  leadFigure: {
    visual: "reliability-workflow",
    kind: "conceptual",
    caption:
      "The workflow the research formalises: from engineering data to a design decision with a stated reliability.",
  },
  sections: {
    overview: [
      {
        type: "p",
        text: "My PhD develops reliable data-driven methods for structural engineering design, for problems where computationally expensive simulations and limited experimental data make conventional design approaches difficult. The application is cold-formed steel design, where much of the available evidence comes from physical tests and detailed numerical models that are expensive to produce.",
      },
      {
        type: "p",
        text: "The central question is not only how accurate a machine learning model is on average, but how much confidence an engineer can place in a particular prediction, and how that confidence should enter a design check.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "Design codes deliver a target reliability through characteristic values and partial safety factors, calibrated against the scatter of test results and the error of the design model. A machine learning surrogate trained on a limited set of tests or simulations is a new kind of design model. Its error varies across the input space, grows when it extrapolates, and is not described by a single bias factor.",
      },
      {
        type: "p",
        text: "If a surrogate's mean prediction is used as if it were a validated design equation, the safety margin it actually delivers is unknown. The research asks how to quantify that margin, and how to set safety factors for surrogate-assisted design so that the target reliability is still met.",
      },
    ],
    methodology: [
      { type: "p", text: "The work connects two bodies of theory that are usually treated separately." },
      {
        type: "p",
        text: "**Probabilistic surrogate models.** Gaussian process regression places a prior over functions and conditions it on observed data. For training inputs $X$, observations $\\mathbf{y}$ and a covariance function $k$, the predictive distribution at a new input $\\mathbf{x}_*$ is Gaussian, with mean and variance",
      },
      {
        type: "math",
        tex: "\\mu_*(\\mathbf{x}_*) = \\mathbf{k}_*^{\\top}\\left(K + \\sigma_n^2 I\\right)^{-1}\\mathbf{y}, \\qquad \\sigma_*^2(\\mathbf{x}_*) = k(\\mathbf{x}_*,\\mathbf{x}_*) - \\mathbf{k}_*^{\\top}\\left(K + \\sigma_n^2 I\\right)^{-1}\\mathbf{k}_*",
      },
      {
        type: "p",
        text: "The predictive variance grows away from the data, so the model reports where it is extrapolating. Whether its intervals are calibrated, meaning a stated 95% interval contains about 95% of outcomes, has to be tested rather than assumed.",
      },
      {
        type: "p",
        text: "**Structural reliability.** Reliability theory defines failure through a limit-state function $g = R - E$, where $R$ is resistance and $E$ is the load effect. The probability of failure and the reliability index are",
      },
      { type: "math", tex: "P_f = \\Pr\\left[\\,g(\\mathbf{X}) \\le 0\\,\\right], \\qquad \\beta = -\\Phi^{-1}(P_f)" },
      {
        type: "p",
        text: "**Linking the two.** When resistance is predicted by a surrogate, the prediction error becomes one of the random variables in $g$. Treating the predictive distribution as a model-uncertainty term lets the reliability of a surrogate-based design be evaluated, and lets design values be defined from lower quantiles of the prediction rather than its mean, in the same way that codes define characteristic values:",
      },
      {
        type: "math",
        tex: "R_k(\\mathbf{x}) = q_{0.05}\\!\\left[\\hat{R}(\\mathbf{x})\\right], \\qquad R_d(\\mathbf{x}) = R_k(\\mathbf{x}) \\,/\\, \\gamma_M",
      },
      {
        type: "figure",
        visual: "gp-reliability-demo",
        kind: "illustrative",
        wide: true,
        caption:
          "A Gaussian process fitted to synthetic data. The panel on the right shows the predictive distribution of resistance at the probed input and, in red, the probability that it falls below the load effect. Away from the data the mean may still exceed the load effect while the probability of failure rises sharply.",
      },
      {
        type: "todo",
        text: "[TO SUPPLY: the specific model-uncertainty formulation, quantile prediction method and calibration tests developed in the thesis, with references once published.]",
      },
    ],
    implementation: [
      {
        type: "p",
        text: "The methods are implemented as a computational workflow that runs from data assembly to a design decision:",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Assemble and preprocess data from physical tests and numerical models, recording the source and scatter of each.",
          "Fit probabilistic surrogates, Gaussian process regression and quantile prediction models, and select their hyperparameters.",
          "Test calibration by comparing stated prediction intervals with observed coverage on held-out data, including inputs outside the training range.",
          "Propagate predictive uncertainty into limit-state functions and compute reliability indices.",
          "Calibrate safety factors so that surrogate-assisted designs meet a target reliability.",
        ],
      },
      {
        type: "todo",
        text: "[TO SUPPLY: software and libraries used, dataset sources and size, and links to any code you can share.]",
      },
    ],
    results: [
      {
        type: "note",
        title: "Research in progress",
        text: "Results will be added after publication. No numerical research results are shown on this page; the interactive figure uses synthetic data.",
      },
      {
        type: "p",
        text: "The interactive figure shows the behaviour the research has to handle. Predictive intervals are narrow where data are dense and widen when the model extrapolates. Two predictions with the same mean can imply probabilities of failure that differ by orders of magnitude, depending on their predictive variance.",
      },
      { type: "todo", text: "[TO SUPPLY: key findings, figures and publications from the PhD as they become available.]" },
    ],
    implications: [
      {
        type: "p",
        text: "Engineers increasingly use machine learning to predict structural capacity where design rules are missing or conservative. For a prediction to be acceptable in design it needs a quantified reliability, not only a small average error. The research aims to give surrogate-assisted design the same footing as code-based design: a stated probability of failure, and safety factors calibrated to deliver it.",
      },
      {
        type: "p",
        text: "The same reasoning applies wherever an expensive model is replaced by a fast approximation and decisions depend on the tail of the prediction rather than its mean.",
      },
    ],
  },
  methods: [
    "gp-regression",
    "surrogate-modelling",
    "quantile-prediction",
    "uncertainty-quantification",
    "calibration",
    "structural-reliability",
    "model-validation",
  ],
  tools: [],
  skills: [
    "Probabilistic machine learning",
    "Uncertainty quantification",
    "Structural reliability theory",
    "Statistical model validation",
    "Cold-formed steel design",
  ],
};

export default project;
