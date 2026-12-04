import type { Project } from "@/lib/types";

const project: Project = {
  slug: "timber-steel-truss-optimisation",
  order: 3,
  tier: "featured",
  title: "Topology optimisation of timber-steel trusses",
  categories: ["Structural optimisation", "Computational engineering", "Sustainability"],
  summary:
    "Mixed-integer optimisation of truss layout and material allocation to minimise embodied carbon, checked with finite element models and physical tests.",
  context: "MEng final-year project, Imperial College London, building on a research exchange at MIT",
  period: "2022 – 2023",
  supervisors: ["Dr Christian Málaga-Chuquitaype (Imperial)", "Professor Josephine Carstensen (MIT)"],
  status: "Completed",
  thumbnail: "truss",
  leadFigure: {
    visual: "truss-demo",
    kind: "illustrative",
    caption:
      "A simplified version of the problem, solved live in your browser as a linear programme with GLPK. Each candidate member can be steel or timber; the optimiser chooses the layout and material that minimise embodied carbon. Change the carbon factors to see the allocation switch. Material values are illustrative, buckling is ignored, and there are no integer variables, so this is not the project's formulation or its results.",
  },
  sections: {
    overview: [
      {
        type: "p",
        text: "My MEng final-year project at Imperial College London, supervised by Dr Christian Málaga-Chuquitaype and Professor Josephine Carstensen (MIT), investigated topology optimisation of timber-steel trusses to minimise embodied carbon while satisfying structural and design requirements. It built on optimisation work I began during a summer research exchange at MIT in 2022.",
      },
      {
        type: "p",
        text: "The project asked which members a truss should have, and which of them should be timber or steel, when the objective is the lowest embodied carbon rather than the lowest weight.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "Timber and steel suit different roles. Timber has low embodied carbon and performs well in compression, but tension members and their connections are less efficient. Steel is strong in tension but carbon-intensive. A carbon-efficient truss therefore mixes materials, and the best layout depends on how materials are allocated.",
      },
      {
        type: "p",
        text: "Choosing a layout and assigning materials together is a combinatorial problem. Conventional design fixes the geometry first and sizes members afterwards, which can miss better configurations. Optimal solutions must also be buildable: a layout with many short, thin members can be mathematically optimal and still impractical.",
      },
    ],
    methodology: [
      {
        type: "p",
        text: "The project used the ground structure method. A grid of nodes is connected by a dense set of candidate members, and the optimisation selects which members exist, their cross-sectional areas and their material.",
      },
      {
        type: "p",
        text: "A representative form of the multi-material problem minimises embodied carbon subject to nodal equilibrium and stress limits, with binary variables for member existence and material choice:",
      },
      {
        type: "math",
        tex: "\\begin{aligned} \\min_{\\mathbf{a},\\,\\mathbf{q},\\,\\mathbf{z}} \\quad & \\sum_{i=1}^{N}\\sum_{m} c_m\\,\\rho_m\\,\\ell_i\\,a_{im} \\\\ \\text{subject to} \\quad & \\mathbf{B}\\textstyle\\sum_m \\mathbf{q}_{m} = \\mathbf{f} \\\\ & -\\sigma^{c}_{m}\\,a_{im} \\le q_{im} \\le \\sigma^{t}_{m}\\,a_{im} \\\\ & 0 \\le a_{im} \\le A_{\\max}\\,z_{im}, \\quad \\textstyle\\sum_m z_{im} \\le 1, \\quad z_{im}\\in\\{0,1\\} \\end{aligned}",
      },
      {
        type: "defs",
        items: [
          { term: "$a_{im}$, $q_{im}$", text: "Cross-sectional area and axial force of member $i$ in material $m$ (timber or steel)" },
          { term: "$c_m \\rho_m$", text: "Embodied carbon per unit volume of material $m$" },
          { term: "$\\ell_i$", text: "Length of member $i$" },
          { term: "$\\sigma^{t}_{m}$, $\\sigma^{c}_{m}$", text: "Design strengths in tension and compression" },
          { term: "$\\mathbf{B}$, $\\mathbf{f}$", text: "Equilibrium matrix of the ground structure and the applied nodal loads" },
          { term: "$z_{im}$", text: "Binary variable: member $i$ exists in material $m$" },
        ],
      },
      {
        type: "p",
        text: "Without the binary variables the problem is a linear programme, which picks the most carbon-efficient material separately for every member; the figure at the top of the page solves that version. The integer variables are what allow practical requirements, such as one material per member, minimum member sizes or a limit on the number of members, to be imposed exactly. They also make the problem much harder to solve, which is why the interactive version leaves them out.",
      },
      {
        type: "todo",
        text: "[TO SUPPLY: the exact formulation used in the project, including its practicality constraints and design checks.]",
      },
    ],
    implementation: [
      {
        type: "figure",
        visual: "optimisation-workflow",
        kind: "conceptual",
        caption: "Computational workflow from ground structure to validated design.",
      },
      {
        type: "list",
        items: [
          "Modelled the design domain as a ground structure of candidate members.",
          "Formulated the carbon objective and constraints as a mixed-integer linear programme, and compared it with nonlinear programming formulations. During the MIT exchange these formulations were implemented, tested and compared in MATLAB.",
          "Checked optimised layouts with finite element models and compared them with physical tests.",
          "Ran sensitivity analyses on geographical and material parameters, such as regional carbon factors and material properties.",
        ],
      },
      { type: "todo", text: "[TO SUPPLY: solver used, problem sizes, finite element software and the test set-up.]" },
    ],
    results: [
      {
        type: "note",
        text: "The carbon comparison in the interactive figure comes from the simplified model on this page, not from the project. Project results will be added from the paper once it is published.",
      },
      {
        type: "gallery",
        items: [
          { alt: "Optimised truss layouts for the design cases", caption: "Optimised layouts." },
          { alt: "Material allocation, timber and steel, in the optimised trusses", caption: "Material allocation in the optimised trusses." },
          { alt: "Embodied carbon of optimised and conventional designs", caption: "Embodied carbon compared with conventional designs." },
        ],
      },
      {
        type: "todo",
        text: "[TO SUPPLY: final layouts, carbon savings against a baseline design, test results and the main sensitivity findings.]",
      },
    ],
    implications: [
      {
        type: "p",
        text: "Embodied carbon is now a design criterion alongside strength and cost. Optimising with mixed materials shows that material choice and layout cannot be separated: the carbon-optimal geometry for a timber-steel truss can differ from the weight-optimal geometry for a steel one. Integer variables make it possible to state practical requirements directly in the optimisation, so the result is a buildable design rather than a theoretical lower bound.",
      },
      {
        type: "p",
        text: "Sensitivity to regional carbon factors matters in practice: the same structure can favour a different material allocation depending on where its materials are produced, as the sliders in the figure at the top of the page show.",
      },
    ],
  },
  methods: ["layout-optimisation", "milp", "nlp", "sensitivity-analysis", "fea", "experimental-validation"],
  tools: ["MATLAB"],
  skills: ["Mathematical programming", "Structural optimisation", "Embodied carbon assessment", "Finite element verification", "Experimental validation"],
  achievements: [
    "First-class MEng dissertation",
    "Robert Bird Group Prize for Best Structures Paper",
    "Co-author of a journal paper under review at Engineering Structures",
  ],
  links: [
    {
      label: "Zhang, Lee, Demirci, Carstensen and Malaga-Chuquitaype, Engineering Structures",
      note: "Under review",
    },
  ],
};

export default project;
