import type { VisualId } from "@/lib/types";
import { StepDiagram } from "./StepDiagram";
import { GPDemo } from "./GPDemo";
import { TrussDemo } from "./TrussDemo";
import { BoltedConnection } from "./BoltedConnection";
import { CoverageScatter, FailureModes, PileConnectorSchematic, TdsSchematic } from "./StaticFigures";

/**
 * Maps the figure ids used in project content files to components.
 * To add a new built-in figure: create the component, add its id to
 * `VisualId` in `src/lib/types.ts`, and register it here.
 */
export function Visual({ id }: { id: VisualId }) {
  switch (id) {
    case "reliability-workflow":
      return (
        <StepDiagram
          steps={[
            { title: "Engineering data", text: "Tests and simulations, each with known scatter.", glyph: "data" },
            { title: "Surrogate model", text: "Probabilistic regression of resistance on inputs.", glyph: "surrogate" },
            { title: "Uncertainty quantification", text: "Predictive distributions, checked for calibration.", glyph: "band" },
            { title: "Reliability assessment", text: "Prediction error enters the limit-state function.", glyph: "reliability" },
            { title: "Design decision", text: "Design values and safety factors for a target β.", glyph: "decision" },
          ]}
        />
      );
    case "gp-reliability-demo":
      return <GPDemo scenario="reliability" />;
    case "gp-extrapolation-demo":
      return <GPDemo scenario="extrapolation" />;
    case "bolted-connection":
      return <BoltedConnection />;
    case "failure-modes":
      return <FailureModes />;
    case "coverage-scatter":
      return <CoverageScatter />;
    case "truss-demo":
      return <TrussDemo />;
    case "optimisation-workflow":
      return (
        <StepDiagram
          steps={[
            { title: "Ground structure", text: "Dense grid of candidate members over the design domain.", glyph: "grid" },
            { title: "Formulation", text: "Carbon objective, equilibrium and design constraints.", glyph: "formulation" },
            { title: "Optimisation", text: "Mixed-integer and nonlinear programming.", glyph: "solve" },
            { title: "Layout and materials", text: "Members, sizes and timber or steel for each.", glyph: "truss" },
            { title: "Finite element check", text: "Verification of the optimised design.", glyph: "contour" },
            { title: "Experimental validation", text: "Comparison with physical tests.", glyph: "test" },
          ]}
        />
      );
    case "pile-connector":
      return <PileConnectorSchematic />;
    case "fe-workflow":
      return (
        <StepDiagram
          steps={[
            { title: "Geometry", text: "Idealisation of the connector and pile segments.", glyph: "geometry" },
            { title: "Materials and contact", text: "Constitutive models and interfaces between parts.", glyph: "material" },
            { title: "Mesh", text: "Element choice and refinement where stresses concentrate.", glyph: "mesh" },
            { title: "Boundary conditions and loads", text: "Supports and the governing load cases.", glyph: "bc" },
            { title: "Interpretation", text: "Stresses, load paths and checks against design limits.", glyph: "contour" },
          ]}
        />
      );
    case "research-design":
      return (
        <StepDiagram
          steps={[
            { title: "Scoping literature review", text: "Map the field of bio-inspired construction.", glyph: "review" },
            { title: "Framework analysis", text: "Review existing sustainability assessment frameworks.", glyph: "framework" },
            { title: "Eleven interviews", text: "Semi-structured interviews with people in the field.", glyph: "interviews" },
            { title: "Critical evaluation", text: "How social sustainability can be evaluated.", glyph: "evaluate" },
          ]}
        />
      );
    case "tds-schematic":
      return <TdsSchematic />;
  }
}
