import type { Project } from "@/lib/types";

const project: Project = {
  slug: "weldless-pile-connector",
  order: 4,
  tier: "featured",
  title: "Finite element modelling of weldless pile connectors",
  categories: ["Finite element analysis", "Structural simulation", "Engineering design"],
  summary:
    "Finite element evaluation of a weldless connector for socketed H-piles during an industry internship. The design is registered as a Chinese design patent and utility model patent.",
  context: "Summer internship, Asia Infrastructure Solutions, Hong Kong",
  period: "Summer 2023",
  status: "Completed",
  thumbnail: "pile",
  leadFigure: {
    visual: "pile-connector",
    kind: "schematic",
    caption:
      "Where the connector sits: a splice between two segments of a socketed steel H-pile, carrying axial load N, shear V and moment M. The connector's geometry is deliberately not drawn.",
  },
  sections: {
    overview: [
      {
        type: "p",
        text: "During a summer internship at Asia Infrastructure Solutions in Hong Kong, I worked on the development of a weldless connector for socketed H-piles. Pile segments are conventionally spliced by welding on site, which takes time and brings safety risks. The connector was designed to improve work safety and construction efficiency.",
      },
      {
        type: "p",
        text: "I developed numerical models of the proposed connection and used finite element analysis to investigate and validate its structural performance. The design is registered as a Chinese design patent and a utility model patent.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "Socketed H-piles are steel H-sections installed in sockets formed in rock and grouted in place, and are a common foundation type in Hong Kong. Long piles are installed in segments that must be joined, and the splice has to carry the pile's design actions without becoming its weak point.",
      },
      {
        type: "p",
        text: "Replacing a weld with a mechanical connector changes how load passes from one segment to the next. Load is transferred through contact and through the connector's own components rather than a continuous weld, so stress concentrations and load paths need to be understood before the design can be relied on. The analysis had to establish:",
      },
      {
        type: "list",
        items: [
          "how load is transferred through the connection under the governing actions;",
          "where stresses concentrate, and whether they remain within acceptable limits;",
          "whether the connection performs adequately against the structural requirements for the pile.",
        ],
      },
    ],
    methodology: [
      {
        type: "p",
        text: "Finite element analysis was used to study the connection's structural behaviour in detail, including regions such as contact interfaces where stresses are difficult to measure directly. The figure below shows the stages of the analysis in general terms.",
      },
      {
        type: "figure",
        visual: "fe-workflow",
        kind: "conceptual",
        caption: "Stages of the finite element analysis.",
      },
      {
        type: "todo",
        text: "[TO SUPPLY: element types, material models, contact definitions, boundary conditions, mesh study, load cases, and the FE software used.]",
      },
    ],
    implementation: [
      {
        type: "gallery",
        items: [
          { src: "/images/projects/weldless-pile-connector/exploded_view.png", alt: "Connection exploded view", caption: "Exploded view of connector", kind: "result" },
          { src: "/images/projects/weldless-pile-connector/assembly.jpg", alt: "Connection assembly.", caption: "Assembled connector", kind: "result" },
          { src: "/images/projects/weldless-pile-connector/fe_modelling_BC.png", alt: "Boundary conditions and loading", caption: "Boundary conditions and loading.", kind: "result" },
        ],
      }
    ],
    results: [
      {
        type: "gallery",
        items: [
          { src: "/images/projects/weldless-pile-connector/bending_major_vid.mp4", alt: "Bending major animation", caption: "Bending about major axis", kind: "result" },
          { src: "/images/projects/weldless-pile-connector/minor_bending_vid.mp4", alt: "Bending minor animation.", caption: "Bending about minor axis", kind: "result" },
          { src: "/images/projects/weldless-pile-connector/moment_rotation.jpg", alt: "Moment rotation response", caption: "Moment rotation response", kind: "result" },
        ],
      },
      {
        type: "todo",
        text: "[TO SUPPLY: key findings, such as the governing stresses, where they occur and how they compare with design limits. Confirm what can be shown publicly.]",
      },
    ],
    implications: [
      {
        type: "p",
        text: "Finite element analysis made it possible to examine load transfer and stress concentrations inside the connector and to check the design against structural requirements before it was relied upon.",
      },
      {
        type: "p",
        text: "During the same internship I developed numerical models of several modular integrated construction (MiC) connection designs, verifying their structural performance at serviceability and ultimate limit states.",
      },
      {
        type: "p",
        text: "Both pieces of work are examples of simulation in practical design: deciding what has to be demonstrated, building a model that can demonstrate it, and interpreting the results for an engineering decision.",
      },
    ],
  },
  methods: ["fea", "limit-state-verification"],
  tools: [],
  skills: ["Finite element modelling", "Connection design", "Load path analysis", "Limit state verification", "Design for construction safety"],
  achievements: ["Chinese design patent CN308603014S", "Chinese utility model patent CN221374159U"],
};

export default project;
