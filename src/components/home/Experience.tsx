import Link from "next/link";
import { awards, leadership, timeline, type TimelineEntry } from "@/content/profile";
import { getProject } from "@/content/projects";
import { Section } from "@/components/layout/Section";

export function Experience() {
  return (
    <Section id="experience" title="Education and experience">
      <Timeline entries={timeline} />

      <div className="mt-14 grid gap-x-10 gap-y-10 md:grid-cols-2">
        <div>
          <h3 className="ui text-ui font-medium text-ink-3">Awards and recognition</h3>
          <ul className="mt-3 space-y-3">
            {awards.map((a) => (
              <li key={a.title}>
                <span className="block text-ink">{a.title}</span>
                <span className="ui block text-caption text-ink-2">{a.detail}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="ui text-ui font-medium text-ink-3">Leadership</h3>
          <ul className="mt-3 space-y-4">
            {leadership.map((l) => (
              <li key={l.title}>
                <span className="block text-ink">{l.title}</span>
                <span className="ui block text-caption text-ink-3">{l.period}</span>
                <span className="mt-1 block text-[0.9375rem] leading-relaxed text-ink-2">{l.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

/** Reusable vertical timeline. */
export function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="relative">
      {entries.map((e, i) => {
        const project = e.project ? getProject(e.project) : undefined;
        return (
          <li key={`${e.title}-${e.period}`} className="relative grid grid-cols-1 gap-x-8 gap-y-1 pb-9 pl-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:pl-0">
            {/* rail */}
            <span aria-hidden className="absolute top-2 bottom-0 left-[3px] w-px bg-rule sm:left-[calc(9rem+15px)]" style={{ display: i === entries.length - 1 ? "none" : undefined }} />
            <span
              aria-hidden
              className={`absolute top-[0.55rem] left-0 h-[7px] w-[7px] rounded-full border sm:left-[calc(9rem+12px)] ${
                e.kind === "Education" ? "border-ink bg-ink" : "border-accent bg-paper"
              }`}
            />
            <div className="ui text-caption sm:pt-0.5">
              <span className="block tabular-nums text-ink">{e.period}</span>
              <span className="block text-ink-3">{e.kind}</span>
            </div>
            <div className="sm:pl-8">
              <h3 className="text-h3 text-ink">{e.title}</h3>
              <p className="ui text-ui text-ink-2">
                {e.organisation}
                {e.location ? `, ${e.location}` : ""}
              </p>
              <ul className="mt-2 max-w-measure space-y-1.5 text-[0.9375rem] leading-relaxed text-ink-2">
                {e.points.map((pt) => (
                  <li key={pt.slice(0, 32)}>{pt}</li>
                ))}
              </ul>
              {project && (
                <Link href={`/projects/${project.slug}/`} className="ui link mt-2 inline-block text-caption">
                  Project: {project.title}
                </Link>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
