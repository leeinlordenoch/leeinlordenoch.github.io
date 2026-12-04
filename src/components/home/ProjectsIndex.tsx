import Link from "next/link";
import { featuredProjects, secondaryProjects } from "@/content/projects";
import { methods } from "@/content/methods";
import { Section, MethodChip } from "@/components/layout/Section";
import { Thumbnail } from "@/components/viz/StaticFigures";
import type { Project } from "@/lib/types";
import { interactiveVisuals } from "@/components/viz/interactive";

const hasDemo = (p: Project) =>
  (p.leadFigure && interactiveVisuals.has(p.leadFigure.visual) && p.leadFigure.visual !== "bolted-connection") ||
  Object.values(p.sections)
    .flat()
    .some((b) => b.type === "figure" && interactiveVisuals.has(b.visual) && b.visual !== "bolted-connection");

export function ProjectsIndex() {
  return (
    <Section
      id="projects"
      title="Selected projects"
      intro="Each project page follows the same structure: the engineering problem, the method and its theory, the computational implementation, results and what they mean for design. Interactive figures let you run simplified versions of the methods."
    >
      <ol className="space-y-0">
        {featuredProjects.map((p) => (
          <ProjectRow key={p.slug} project={p} />
        ))}
      </ol>

      <h3 className="ui mt-14 text-ui font-medium text-ink-3">Other research</h3>
      <ul className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-2">
        {secondaryProjects.map((p) => (
          <li key={p.slug} className="border-t border-rule pt-4">
            <Link href={`/projects/${p.slug}/`} className="group block">
              <span className="block text-h3 text-ink group-hover:text-accent">{p.title}</span>
              <span className="ui mt-1 block text-caption text-ink-3">
                {p.context}, {p.period}
              </span>
              <span className="mt-2 block text-[0.9375rem] leading-relaxed text-ink-2">{p.summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Reusable project card used on the homepage. */
export function ProjectRow({ project: p }: { project: Project }) {
  return (
    <li className="border-t border-rule first:border-t-0 [&:first-child>a]:pt-0">
      <Link href={`/projects/${p.slug}/`} className="group grid grid-cols-1 gap-x-8 gap-y-4 py-8 sm:grid-cols-[12rem_minmax(0,1fr)]">
        <div className="max-w-[16rem] self-start rounded-md border border-rule bg-white p-3 transition-colors group-hover:border-rule-strong">
          <Thumbnail id={p.thumbnail} />
        </div>
        <div>
          <p className="ui text-caption text-ink-3">{p.categories.join(", ")}</p>
          <h3 className="mt-1 text-[1.5rem] leading-snug text-ink transition-colors group-hover:text-accent">{p.title}</h3>
          <p className="mt-2 max-w-measure text-ink-2">{p.summary}</p>
          <p className="ui mt-3 text-caption text-ink-3">
            {p.context}, {p.period}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {p.methods.slice(0, 4).map((m) => (
              <MethodChip key={m}>{methods[m].name}</MethodChip>
            ))}
          </div>
          <p className="ui mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="text-ui text-accent underline decoration-accent/40 underline-offset-4 group-hover:decoration-accent">
              Read the project
            </span>
            {hasDemo(p) && <span className="text-caption text-ink-3">Includes a figure you can run in the browser</span>}
          </p>
        </div>
      </Link>
    </li>
  );
}
