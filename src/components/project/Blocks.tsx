import type { Block, Project } from "@/lib/types";
import { Visual } from "@/components/viz/registry";
import { interactiveVisuals } from "@/components/viz/interactive";
import { Figure, Gallery, Todo } from "@/components/ui/Figure";
import { DisplayMath, RichText } from "@/components/ui/RichText";
import { sectionHeadings } from "@/content/projects";

/** A block with its figure or equation number attached. */
export type NumberedBlock = Block & { n?: number; ns?: (number | undefined)[] };

/**
 * Number figures and equations in reading order across the whole page.
 * The lead figure, if any, is Figure 1.
 */
export function numberProject(p: Project) {
  let fig = p.leadFigure ? 1 : 0;
  let eq = 0;
  const sections = Object.fromEntries(
    sectionHeadings.map(({ key }) => [
      key,
      p.sections[key].map((b): NumberedBlock => {
        if (b.type === "figure" || b.type === "image") return { ...b, n: ++fig };
        if (b.type === "math") return { ...b, n: ++eq };
        if (b.type === "gallery") return { ...b, ns: b.items.map((it) => (it.src ? ++fig : undefined)) };
        return b;
      }),
    ]),
  ) as Record<(typeof sectionHeadings)[number]["key"], NumberedBlock[]>;
  return sections;
}

export function Blocks({ blocks }: { blocks: NumberedBlock[] }) {
  return (
    <div className="prose-body">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  );
}

function BlockView({ block: b }: { block: NumberedBlock }) {
  switch (b.type) {
    case "p":
      return (
        <p className="max-w-measure">
          <RichText text={b.text} />
        </p>
      );
    case "list": {
      const Tag = b.ordered ? "ol" : "ul";
      return (
        <Tag className="max-w-measure">
          {b.items.map((it) => (
            <li key={it.slice(0, 40)}>
              <RichText text={it} />
            </li>
          ))}
        </Tag>
      );
    }
    case "math":
      return (
        <div className="grid max-w-[46rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-1">
          <DisplayMath tex={b.tex} />
          <span className="ui text-caption tabular-nums text-ink-3">({b.n})</span>
        </div>
      );
    case "figure":
      return (
        <div className="py-3">
          <Figure n={b.n} kind={b.kind} caption={b.caption} interactive={interactiveVisuals.has(b.visual)}>
            <Visual id={b.visual} />
          </Figure>
        </div>
      );
    case "image":
      return (
        <div className="py-3">
          <Figure n={b.n} kind={b.kind} caption={b.caption}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.src} alt={b.alt} className="block h-auto w-full" loading="lazy" />
          </Figure>
        </div>
      );
    case "gallery":
      return (
        <div className="py-3">
          <Gallery items={b.items} caption={b.caption} numbers={b.ns} />
        </div>
      );
    case "todo":
      return (
        <div className="max-w-measure">
          <Todo text={b.text} />
        </div>
      );
    case "defs":
      return (
        <dl className="ui grid max-w-measure grid-cols-[minmax(6rem,auto)_1fr] gap-x-5 gap-y-1.5 border-l-2 border-rule pl-4 text-caption">
          {b.items.map((d) => (
            <div key={d.term} className="contents">
              <dt className="text-ink">
                <RichText text={d.term} />
              </dt>
              <dd className="text-ink-2">
                <RichText text={d.text} />
              </dd>
            </div>
          ))}
        </dl>
      );
    case "note":
      return (
        <div className="max-w-measure rounded-md border-l-2 border-accent bg-accent-tint/60 px-4 py-3">
          {b.title && <p className="ui text-ui font-medium text-accent-deep">{b.title}</p>}
          <p className="text-[0.9375rem] text-ink-2">
            <RichText text={b.text} />
          </p>
        </div>
      );
  }
}
