/**
 * Content types for the portfolio.
 *
 * Every project is a plain TypeScript object (see `src/content/projects/`).
 * Text fields accept a small inline syntax, rendered by `<RichText>`:
 *
 *   **bold**   *italic*   $x^2$ (inline maths, KaTeX)   [label](https://link)
 *   [TO SUPPLY: what is missing]   (shown as a highlighted placeholder)
 */

import type { MethodId } from "@/content/methods";

/** How a figure relates to real research output. Shown in every caption. */
export type FigureKind =
  /** A diagram of an idea or a process. Contains no data. */
  | "conceptual"
  /** An interactive or computed figure using synthetic data or a toy model. */
  | "illustrative"
  /** A drawing of a physical object, not to scale. */
  | "schematic"
  /** A real figure from the project (image supplied by Enoch). */
  | "result";

/** Identifiers of the built-in technical figures (see `components/viz/registry.tsx`). */
export type VisualId =
  | "reliability-workflow"
  | "gp-reliability-demo"
  | "gp-extrapolation-demo"
  | "bolted-connection"
  | "failure-modes"
  | "coverage-scatter"
  | "truss-demo"
  | "optimisation-workflow"
  | "pile-connector"
  | "fe-workflow"
  | "research-design"
  | "tds-schematic";

export type Block =
  | { type: "p"; text: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  /** Display equation in LaTeX. Numbered automatically on the page. */
  | { type: "math"; tex: string; note?: string }
  /** A built-in technical figure. Numbered automatically. */
  | { type: "figure"; visual: VisualId; caption: string; kind: FigureKind; wide?: boolean }
  /** An image file placed in `public/images/projects/<slug>/`. Numbered automatically. */
  | { type: "image"; src: string; alt: string; caption: string; kind: FigureKind; wide?: boolean }
  /** A row of images or empty slots waiting for images. */
  | { type: "gallery"; items: GalleryItem[]; caption?: string }
  /** A block-level placeholder for missing material. Hidden if `site.showPlaceholders` is false. */
  | { type: "todo"; text: string }
  /** Short definition list, e.g. variables in an equation. */
  | { type: "defs"; items: { term: string; text: string }[] }
  /** A highlighted paragraph. */
  | { type: "note"; title?: string; text: string };

export interface GalleryItem {
  /** Path under `public/`, e.g. `/images/projects/pile-connector/mesh.png`. Leave empty for a placeholder slot. */
  src?: string;
  alt: string;
  caption: string;
  kind?: FigureKind;
}

export interface ProjectLink {
  label: string;
  href?: string;
  /** Shown when `href` is missing, e.g. "Under review". */
  note?: string;
}

/** The eight-part structure used on every project page. */
export interface ProjectSections {
  overview: Block[];
  problem: Block[];
  methodology: Block[];
  implementation: Block[];
  results: Block[];
  implications: Block[];
}

export interface Project {
  /** URL segment: /projects/<slug>/ */
  slug: string;
  /** Sort order on the homepage (lower first). */
  order: number;
  /** "featured" projects get a full row on the homepage; "secondary" ones a compact entry. */
  tier: "featured" | "secondary";
  title: string;
  /** Up to three short category labels. */
  categories: string[];
  /** One sentence for the homepage and link previews. */
  summary: string;
  /** Where and in what capacity, e.g. "PhD research, University of Cambridge". */
  context: string;
  period: string;
  supervisors?: string[];
  status?: string;
  /** Small figure shown on the homepage row. */
  thumbnail: ThumbnailId;
  /** Figure shown under the title on the project page. */
  leadFigure?: { visual: VisualId; caption: string; kind: FigureKind };
  sections: ProjectSections;
  /** Optional replacement headings, e.g. for a project with no computational part. */
  sectionTitles?: Partial<Record<keyof ProjectSections, string>>;
  /** Numerical and statistical methods, drawn from the shared registry. */
  methods: MethodId[];
  /** Software and languages. List only what can be verified. */
  tools: string[];
  /** Broader technical skills demonstrated. */
  skills: string[];
  achievements?: string[];
  links?: ProjectLink[];
}

export type ThumbnailId = "gp" | "bolt" | "truss" | "pile" | "interviews" | "tds";
