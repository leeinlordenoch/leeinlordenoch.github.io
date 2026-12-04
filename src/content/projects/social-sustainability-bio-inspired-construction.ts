import type { Project } from "@/lib/types";

const project: Project = {
  slug: "social-sustainability-bio-inspired-construction",
  order: 10,
  tier: "secondary",
  title: "Social sustainability in bio-inspired construction",
  categories: ["Engineering research", "Sustainability", "Literature review"],
  summary:
    "MPhil research on how social sustainability can be evaluated in bio-inspired construction, combining a scoping review, framework analysis and eleven interviews.",
  context: "MPhil dissertation, University of Cambridge",
  period: "2023 – 2024",
  supervisors: ["Dr Damian Palin"],
  status: "Completed",
  thumbnail: "interviews",
  leadFigure: {
    visual: "research-design",
    kind: "conceptual",
    caption: "Research design of the dissertation.",
  },
  sectionTitles: { implementation: "Research design and analysis", results: "Findings" },
  sections: {
    overview: [
      {
        type: "p",
        text: "My MPhil research at the University of Cambridge investigated how social sustainability can be evaluated in bio-inspired construction, an emerging field that draws on biological systems for new materials and building processes.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "When a new construction technology is assessed, environmental performance usually receives most attention. The social dimension, meaning the effects on workers, communities and users, is harder to define and measure. The research asked how it can be evaluated for technologies that are still emerging.",
      },
    ],
    methodology: [
      {
        type: "list",
        items: [
          "A scoping literature review of bio-inspired construction and its assessment.",
          "Analysis of existing sustainability assessment frameworks.",
          "Eleven semi-structured interviews.",
          "Critical evaluation of social sustainability in construction innovation.",
        ],
      },
    ],
    implementation: [
      { type: "todo", text: "[TO SUPPLY: who was interviewed (in general terms) and how the interviews were analysed.]" },
    ],
    results: [{ type: "todo", text: "[TO SUPPLY: main findings and any framework proposed.]" }],
    implications: [
      {
        type: "p",
        text: "The project developed my ability to conduct independent research, synthesise complex information and build structured analytical frameworks. The same habits apply to computational work: defining the question precisely and choosing criteria before choosing a method.",
      },
    ],
  },
  methods: ["literature-review", "interviews"],
  tools: [],
  skills: ["Independent research", "Qualitative methods", "Framework analysis", "Sustainability assessment"],
};

export default project;
