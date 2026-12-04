/**
 * About text, education and experience timeline, awards, publications,
 * patents and skills. Everything here is taken from the CV (October 2026).
 */

export const about = {
  paragraphs: [
    "I am a third-year PhD researcher in the Department of Engineering at the University of Cambridge. My research develops uncertainty quantification methods that make data-driven structural design trustworthy, with application to cold-formed steel.",
    "My background is in civil and structural engineering. At Imperial College London I worked on structural optimisation and numerical modelling, at MIT on mixed-integer optimisation of trusses for embodied carbon, and in industry on finite element models of new connection designs. My current work adds probabilistic machine learning and reliability theory to that foundation.",
    "The thread through all of it is the same: formulate the engineering problem carefully, choose a numerical method that suits it, and be explicit about how far the result can be trusted.",
  ],
  pillars: [
    {
      title: "Engineering mechanics",
      text: "Structural analysis, connection behaviour, steel and timber design, limit states.",
    },
    {
      title: "Numerical simulation",
      text: "Finite element modelling of components and connections; diffusion–trapping models.",
    },
    {
      title: "Optimisation",
      text: "Ground structure methods, mixed-integer and nonlinear programming, sensitivity analysis.",
    },
    {
      title: "Statistical learning",
      text: "Gaussian processes, quantile prediction, uncertainty quantification, calibration.",
    },
    {
      title: "Research to practice",
      text: "Patented connector design, industry consultancy, experimental validation.",
    },
  ],
};

export type TimelineKind = "Education" | "Industry" | "Research";

export interface TimelineEntry {
  period: string;
  kind: TimelineKind;
  title: string;
  organisation: string;
  location?: string;
  points: string[];
  /** Slug of a related project page. */
  project?: string;
}

export const timeline: TimelineEntry[] = [
  {
    period: "2024 – present",
    kind: "Education",
    title: "PhD in Engineering",
    organisation: "University of Cambridge, King's College",
    points: [
      "Uncertainty quantification for trustworthy data-driven approaches to structural design, with application to cold-formed steel design. Supervised by Dr Jurgen Becque.",
      "Supervisor for engineering and architecture students in structural design and mechanics modules.",
    ],
    project: "data-driven-structural-reliability",
  },
  {
    period: "2023 – 2024",
    kind: "Education",
    title: "MPhil in Engineering for Sustainable Development",
    organisation: "University of Cambridge",
    points: [
      "Client consultancy project with Arup and Canary Wharf Group on decarbonising the construction industry.",
      "Dissertation on the sustainability evaluation of bio-inspired construction, supervised by Dr Damian Palin.",
    ],
    project: "social-sustainability-bio-inspired-construction",
  },
  {
    period: "Summer 2023",
    kind: "Industry",
    title: "Summer intern",
    organisation: "Asia Infrastructure Solutions",
    location: "Hong Kong",
    points: [
      "Developed and numerically evaluated a weldless connection for socketed H-piles, designed to improve work safety and construction efficiency. The design is registered as a Chinese design patent and utility model patent.",
      "Developed numerical models of modular integrated construction (MiC) connection designs to verify structural performance at serviceability and ultimate limit states.",
    ],
    project: "weldless-pile-connector",
  },
  {
    period: "2019 – 2023",
    kind: "Education",
    title: "MEng Civil Engineering, First-class honours",
    organisation: "Imperial College London",
    points: [
      "Final-year project on topology optimisation of timber-steel trusses for reduced embodied carbon, co-supervised by Dr Christian Málaga-Chuquitaype (Imperial) and Professor Josephine Carstensen (MIT). Awarded the Robert Bird Group Prize for Best Structures Paper.",
      "Dean's List for three consecutive years.",
      "Undergraduate teaching assistant for Mechanics 1, Mathematics 1 and Mathematics 2.",
    ],
    project: "timber-steel-truss-optimisation",
  },
  {
    period: "Summer 2022",
    kind: "Research",
    title: "Summer exchange research intern",
    organisation: "Massachusetts Institute of Technology",
    points: [
      "Multi-material topology optimisation of trusses for embodied carbon, supervised by Professor Josephine Carstensen and funded by the Turing Scheme.",
      "Validated, tested and compared nonlinear and mixed-integer linear programming formulations in MATLAB, with practicality constraints to keep designs buildable.",
    ],
    project: "timber-steel-truss-optimisation",
  },
  {
    period: "2022",
    kind: "Research",
    title: "Undergraduate researcher",
    organisation: "Imperial College London",
    points: [
      "Hydrogen embrittlement: quantifying lattice hydrogen concentrations in thermal desorption spectroscopy (TDS) experiments, supervised by Dr Emilio Martínez-Pañeda.",
      "Extended a single-trap model based on Oriani's equilibrium to a multi-trap formulation predicting hydrogen desorption from alloys, and validated it against experimental data.",
    ],
    project: "hydrogen-trapping-model",
  },
];

export const publications = [
  {
    authors: "Zhang, Z., Lee, I.L., Demirci, C., Carstensen, J.V. and Malaga-Chuquitaype, C.",
    year: "2026",
    title:
      "Material allocation strategies in carbon-optimized timber-steel trusses: experimental and numerical comparison",
    venue: "Engineering Structures",
    status: "Under review, submitted 2026",
    href: "",
    project: "timber-steel-truss-optimisation",
  },
];

export const patents = [
  {
    title: "High strength weldless connector for socketed H-piles",
    kind: "Chinese design patent",
    number: "CN308603014S",
    project: "weldless-pile-connector",
  },
  {
    title: "High strength weldless connector for socketed H-piles",
    kind: "Chinese utility model patent",
    number: "CN221374159U",
    project: "weldless-pile-connector",
  },
];

export const awards = [
  { title: "Robert Bird Group Prize for Best Structures Paper", detail: "Imperial College London, MEng final-year project" },
  { title: "Dean's List", detail: "Imperial College London, three consecutive years" },
  { title: "Turing Scheme award", detail: "MIT summer research exchange, 2022" },
  { title: "Associate Fellow of the Higher Education Academy", detail: "2026" },
  { title: "DataCamp Associate Data Scientist certification", detail: "2024, valid to 2027" },
];

export const leadership = [
  {
    title: "Co-President, Hong Kong Postgraduate Scholar Association",
    period: "2024 – present",
    text: "Lead a committee of seven organising social and academic events for more than 80 Cambridge postgraduates from Hong Kong and OxHKScholars at Oxford.",
  },
  {
    title: "Cambridge i-Teams, Global Volcano Risk Alliance",
    period: "2024",
    text: "Co-led a team of eight on market analysis and systems thinking to develop an outreach and business plan for volcanic risk awareness.",
  },
];

/** Skill categories as specified in the brief. */
export const skillGroups = [
  {
    title: "Programming and scientific computing",
    items: ["Python", "MATLAB", "Numerical computing", "Data processing and visualisation", "Scientific programming"],
  },
  {
    title: "Machine learning and data science",
    items: [
      "Regression modelling",
      "Gaussian processes",
      "Probabilistic machine learning",
      "Uncertainty quantification",
      "Statistical analysis",
      "Model validation",
    ],
  },
  {
    title: "Computational mechanics and simulation",
    items: [
      "Finite element analysis",
      "Structural mechanics",
      "Numerical modelling",
      "Computational structural analysis",
      "Simulation validation",
    ],
  },
  {
    title: "Optimisation and mathematical modelling",
    items: [
      "Mixed-integer linear programming",
      "Structural optimisation",
      "Mathematical programming",
      "Structural reliability",
      "Probabilistic methods",
    ],
  },
];

/**
 * Software and languages, kept separate so that only verified tools appear.
 * Add FEA packages and Python libraries here once confirmed.
 */
export const tools: { name: string; context: string }[] = [
  { name: "Python", context: "Data science and machine learning" },
  { name: "MATLAB", context: "Nonlinear and mixed-integer optimisation formulations (MIT)" },
];

export const toolsToSupply =
  "[TO SUPPLY: finite element software used (e.g. for the pile connector and MiC models), Python libraries for the machine learning work, and any other packages you are happy to be assessed on]";
