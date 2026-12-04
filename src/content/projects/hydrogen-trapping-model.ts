import type { Project } from "@/lib/types";

const project: Project = {
  slug: "hydrogen-trapping-model",
  order: 11,
  tier: "secondary",
  title: "Multi-trap modelling of hydrogen desorption in alloys",
  categories: ["Numerical modelling", "Materials", "Model validation"],
  summary:
    "Extended a diffusion model based on Oriani's equilibrium from one trap type to several, to predict thermal desorption spectra, and validated it against experiments.",
  context: "Undergraduate research, Imperial College London",
  period: "2022",
  supervisors: ["Dr Emilio Martínez-Pañeda"],
  status: "Completed",
  thumbnail: "tds",
  leadFigure: {
    visual: "tds-schematic",
    kind: "illustrative",
    caption:
      "What a thermal desorption spectrum looks like when hydrogen is held at two kinds of trap: each population desorbs over its own temperature range. Computed from simple first-order desorption kinetics with synthetic parameters, not from the project's model or data.",
  },
  sections: {
    overview: [
      {
        type: "p",
        text: "Hydrogen embrittlement reduces the ductility and toughness of steels and other alloys. Predicting it requires knowing how much hydrogen sits in the crystal lattice and how much is held at traps such as dislocations, grain boundaries and precipitates. Thermal desorption spectroscopy (TDS) measures the hydrogen released as a sample is heated at a constant rate, but interpreting a spectrum requires a model.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "A single-trap model cannot represent a material with several trap types, each releasing hydrogen over a different temperature range. The project aimed to quantify lattice hydrogen concentrations by modelling TDS experiments with multiple trap populations.",
      },
    ],
    methodology: [
      {
        type: "p",
        text: "Oriani's equilibrium assumes that lattice and trapped hydrogen are in local equilibrium. For each trap type $i$ with binding energy $E_{b,i}$, the occupancies are related by",
      },
      {
        type: "math",
        tex: "\\frac{\\theta_{T,i}}{1-\\theta_{T,i}} = \\frac{\\theta_L}{1-\\theta_L}\\,\\exp\\!\\left(\\frac{E_{b,i}}{RT}\\right)",
      },
      { type: "p", text: "and hydrogen conservation, with diffusion through the lattice, gives" },
      {
        type: "math",
        tex: "\\frac{\\partial C_L}{\\partial t} + \\sum_i \\frac{\\partial C_{T,i}}{\\partial t} = \\nabla\\cdot\\left(D_L \\nabla C_L\\right), \\qquad T(t) = T_0 + \\phi\\, t",
      },
      {
        type: "defs",
        items: [
          { term: "$\\theta_L$, $\\theta_{T,i}$", text: "Occupancy of lattice sites and of trap sites of type $i$" },
          { term: "$C_L$, $C_{T,i}$", text: "Hydrogen concentration in the lattice and in traps of type $i$" },
          { term: "$D_L$", text: "Lattice diffusivity, a function of temperature" },
          { term: "$\\phi$", text: "Heating rate of the TDS test" },
        ],
      },
      {
        type: "p",
        text: "Extending the single-trap formulation to several trap types adds one equilibrium relation per type. The coupled equations are solved numerically as the specimen heats, and the predicted desorption flux is compared with the measured spectrum.",
      },
    ],
    implementation: [
      {
        type: "todo",
        text: "[TO SUPPLY: numerical scheme (e.g. finite differences in space and time stepping), software used, and the experimental data used for validation.]",
      },
    ],
    results: [
      { type: "p", text: "The multi-trap model was validated against experimental TDS data." },
      { type: "todo", text: "[TO SUPPLY: a plot comparing predicted and measured spectra, and fitted trap parameters, if available.]" },
    ],
    implications: [
      {
        type: "p",
        text: "Separating lattice and trapped hydrogen is a prerequisite for models that predict when embrittlement cracking starts. The project was my first experience of taking a model from governing equations to a numerical solution and testing it against experiments.",
      },
    ],
  },
  methods: ["diffusion-modelling", "experimental-validation"],
  tools: [],
  skills: ["Numerical modelling", "Partial differential equations", "Model validation", "Materials science"],
};

export default project;
