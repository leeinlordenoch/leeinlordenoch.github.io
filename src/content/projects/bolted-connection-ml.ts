import type { Project } from "@/lib/types";

const project: Project = {
  slug: "bolted-connection-ml",
  order: 2,
  tier: "featured",
  title: "Data-driven approach to bolted connection design",
  categories: ["Data science", "Structural engineering", "Machine learning"],
  summary:
    "Generalising Eurocode design procedure with Gaussian Processes. Predicting the resistance of bolted connections in cold-formed steel from geometric and material parameters, with prediction uncertainty that remains code-compliant under sparse data and extrapolation.",
  context: "PhD research, University of Cambridge",
  period: "2024 – present",
  supervisors: ["Dr Jurgen Becque"],
  status: "In progress",
  thumbnail: "bolt",
  leadFigure: {
    visual: "bolted-connection",
    kind: "schematic",
    caption: "Single-bolt connection in a thin steel sheet and the five input parameters of the model. Hover over a parameter to locate it.",
  },
  sections: {
    overview: [
      {
        type: "p",
        text: "This project applies data-driven modelling to predict the structural resistance of bolted connections in cold-formed steel structures. Thin-walled bolted connections can fail by several mechanisms, and which one governs depends nonlinearly on the geometry and the strength of the steel.",
      },
      {
        type: "p",
        text: "The aim is a model that captures those nonlinear relationships, reports its own uncertainty, and behaves predictably when it is asked about connections unlike those in its training data.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "Relevant inputs include the yield strength $f_y$, bolt diameter $d$, hole diameter $d_0$, end distance $e_1$ and edge distance $e_2$. Design standards treat each failure mode with a separate equation. A data-driven model offers a single predictor, but three features of the problem make this harder than a standard regression task:",
      },
      {
        type: "list",
        items: [
          "**Sparse data.** Physical tests are expensive, so the dataset is small relative to the dimension of the input space, and some regions contain few tests or none.",
          "**Different failure mechanisms.** Bearing, end tear-out, net-section fracture and bolt shear govern in different parts of the parameter space. Resistance changes character where one mechanism takes over from another, which a single smooth model can blur.",
          "**Extrapolation.** Designers will query geometries outside the tested range. The model must signal when it is extrapolating instead of returning a confident but unsupported prediction.",
        ],
      },
      {
        type: "figure",
        visual: "failure-modes",
        kind: "conceptual",
        caption: "Failure mechanisms of a single-bolt connection in thin sheet. The load acts to the left; red marks where failure develops.",
      },
    ],
    methodology: [
      { type: "p", text: "The modelling follows standard data science practice, adapted to small engineering datasets." },
      {
        type: "list",
        ordered: true,
        items: [
          "**Preprocessing and exploratory analysis.** Assemble test data, check units and consistency, and examine the coverage and correlation of the input parameters.",
          "**Regression and surrogate modelling.** Compare regression models for connection resistance, with Gaussian process regression as the main probabilistic model.",
          "**Prediction uncertainty.** Use the predictive variance to attach an interval to every prediction.",
          "**Validation and generalisation.** Test on held-out data, with particular attention to inputs outside the region covered by the training data.",
        ],
      },
      {
        type: "p",
        text: "Design rules for bearing and tear-out are written in terms of ratios such as $e_1/d_0$ and $e_2/d_0$, which makes non-dimensional features a natural candidate. Plotting the data in those terms also shows how much of the design space a dataset actually covers.",
      },
      {
        type: "figure",
        visual: "coverage-scatter",
        kind: "illustrative",
        caption:
          "Coverage of a sparse dataset in two non-dimensional inputs. Points cluster around common detailing choices; a query outside the convex hull of the training inputs is an extrapolation, even if each coordinate is within its own observed range.",
      },
    ],
    implementation: [
      {
        type: "figure",
        visual: "gp-extrapolation-demo",
        kind: "illustrative",
        wide: true,
        caption:
          "A one-dimensional analogue: synthetic resistance against end distance ratio, rising linearly while tear-out governs and levelling off when bearing takes over. The data stop partway along. Fit the hyperparameters, then show the true function to see where the model's interval does and does not contain it.",
      },
      {
        type: "todo",
        text: "[TO SUPPLY: dataset source and size, models compared, software and libraries, and validation strategy (e.g. cross-validation scheme, held-out extrapolation tests).]",
      },
    ],
    results: [
      {
        type: "note",
        title: "No metrics shown yet",
        text: "Model performance will be reported here once published. The figures on this page are illustrative and use synthetic data.",
      },
      {
        type: "gallery",
        items: [
          { alt: "Parity plot of predicted against tested resistance", caption: "Predicted against tested resistance on held-out data." },
          { alt: "Coverage of prediction intervals on held-out data", caption: "Observed coverage of the prediction intervals." },
          { alt: "Comparison of model predictions with design code equations", caption: "Comparison with design code predictions." },
        ],
      },
    ],
    implications: [
      {
        type: "p",
        text: "A model that is accurate on average but overconfident outside its data is unsafe in design. Quantifying prediction uncertainty, and checking it against held-out tests, is what turns a regression model into a tool an engineer can use with a known level of confidence. The project is a test case for the reliability framework in my main PhD research.",
      },
    ],
  },
  methods: ["data-preprocessing", "regression", "gp-regression", "surrogate-modelling", "uncertainty-quantification", "model-validation"],
  tools: [],
  skills: ["Exploratory data analysis", "Regression modelling", "Probabilistic prediction", "Model validation", "Steel connection behaviour"],
};

export default project;
