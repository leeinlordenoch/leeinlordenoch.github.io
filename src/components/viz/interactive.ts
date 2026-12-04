import type { VisualId } from "@/lib/types";

/** Figures that respond to input; their captions are tagged "Interactive". */
export const interactiveVisuals = new Set<VisualId>([
  "gp-reliability-demo",
  "gp-extrapolation-demo",
  "truss-demo",
  "bolted-connection",
]);
