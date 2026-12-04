/**
 * All projects. To add one: create a file in this folder (copy an existing
 * project as a template), then import it and add it to the list below.
 * Pages, the homepage list, the methods index and the sitemap update automatically.
 */
import type { Project } from "@/lib/types";
import dataDrivenReliability from "./data-driven-structural-reliability";
import boltedConnection from "./bolted-connection-ml";
import trussOptimisation from "./timber-steel-truss-optimisation";
import pileConnector from "./weldless-pile-connector";
import bioInspired from "./social-sustainability-bio-inspired-construction";
import hydrogen from "./hydrogen-trapping-model";

const all: Project[] = [dataDrivenReliability, boltedConnection, trussOptimisation, pileConnector, bioInspired, hydrogen];

export const projects = [...all].sort((a, b) => a.order - b.order);

export const featuredProjects = projects.filter((p) => p.tier === "featured");
export const secondaryProjects = projects.filter((p) => p.tier === "secondary");

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** The eight headings used on every project page, in order. */
export const sectionHeadings = [
  { key: "overview", title: "Overview" },
  { key: "problem", title: "Engineering problem and motivation" },
  { key: "methodology", title: "Methodology and theory" },
  { key: "implementation", title: "Computational implementation" },
  { key: "results", title: "Results and visualisations" },
  { key: "implications", title: "Engineering implications" },
] as const;
