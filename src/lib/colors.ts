/**
 * Colours used inside figures. Kept in TypeScript (not only CSS) because the
 * canvas and SVG figures need literal values.
 */

export const ink = {
  1: "#142033",
  2: "#46536a",
  3: "#67728a",
  rule: "#d9dfe7",
  ruleStrong: "#b9c3d1",
  paper: "#fbfcfd",
  plate: "#f2f5f9",
};

export const accent = "#2756a8";
export const accentTint = "#e6edf8";
export const failure = "#b4372f";
export const failureTint = "rgba(180, 55, 47, 0.16)";

/** Material pair for the truss figures (validated for colour-vision deficiency). */
export const material = {
  steel: "#2a5c9e",
  timber: "#b07a2a",
};

/**
 * Eight-band sequential ramp, one hue (blue), light to dark, for stress
 * contours. Banded rather than continuous, as in FE post-processors.
 */
export const contourRamp = [
  "#edf2f9",
  "#d3e0f1",
  "#b1c8e6",
  "#88abd8",
  "#5f8ac6",
  "#3c6caf",
  "#255193",
  "#143670",
];
