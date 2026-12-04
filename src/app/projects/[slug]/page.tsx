import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects, sectionHeadings } from "@/content/projects";
import { methods } from "@/content/methods";
import { Blocks, numberProject } from "@/components/project/Blocks";
import { ProjectToc } from "@/components/project/ProjectToc";
import { Figure, Todo } from "@/components/ui/Figure";
import { Visual } from "@/components/viz/registry";
import { interactiveVisuals } from "@/components/viz/interactive";
import { MethodChip } from "@/components/layout/Section";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}/` },
    openGraph: { title: p.title, description: p.summary, url: `/projects/${p.slug}/`, type: "article" },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();

  const numbered = numberProject(p);
  const tocItems = [
    ...sectionHeadings.map((s) => ({ id: s.key, label: p.sectionTitles?.[s.key] ?? s.title })),
    { id: "skills-and-tools", label: "Technical skills and tools" },
  ];
  const idx = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[idx - 1];
  const next = projects[idx + 1];

  return (
    <article className="mx-auto max-w-page px-5 sm:px-8">
      {/* header */}
      <header className="pt-8 pb-10 md:pt-12">
        <nav aria-label="Breadcrumb" className="ui text-caption text-ink-3">
          <Link href="/#projects" className="hover:text-ink">
            Projects
          </Link>
          <span aria-hidden> / </span>
          <span className="text-ink-2">{p.categories[0]}</span>
        </nav>
        <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="ui text-caption text-ink-3">{p.categories.join(", ")}</p>
            <h1 className="mt-2 text-[2.25rem] leading-[1.08] tracking-[-0.015em] text-ink sm:text-[3rem]">{p.title}</h1>
            <p className="mt-5 max-w-measure text-lede text-ink-2">{p.summary}</p>
          </div>
          <dl className="ui grid content-start gap-y-3 text-caption md:col-span-4 md:border-l md:border-rule md:pl-6">
            <Meta label="Context" value={p.context} />
            <Meta label="Period" value={p.period} />
            {p.supervisors && <Meta label={p.supervisors.length > 1 ? "Supervisors" : "Supervisor"} value={p.supervisors.join("; ")} />}
            {p.status && <Meta label="Status" value={p.status} />}
            {p.achievements && (
              <div>
                <dt className="text-ink-3">Outcomes</dt>
                <dd>
                  <ul className="mt-0.5 space-y-0.5 text-ink">
                    {p.achievements.map((a) => (
                      <li key={a}>{a}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </header>

      {p.leadFigure && (
        <div className="pb-12">
          <Figure n={1} kind={p.leadFigure.kind} caption={p.leadFigure.caption} interactive={interactiveVisuals.has(p.leadFigure.visual)}>
            <Visual id={p.leadFigure.visual} />
          </Figure>
        </div>
      )}

      {/* body */}
      <div className="grid grid-cols-1 gap-x-10 border-t border-rule pt-10 md:grid-cols-12">
        <aside className="hidden md:col-span-3 md:block">
          <div className="sticky top-24">
            <ProjectToc items={tocItems} />
          </div>
        </aside>
        <div className="min-w-0 md:col-span-9">
          {sectionHeadings.map((s, i) => (
            <section key={s.key} id={s.key} aria-labelledby={`${s.key}-h`} className="scroll-mt-24 pb-14">
              <h2 id={`${s.key}-h`} className="mb-5 flex items-baseline gap-3 text-[1.625rem] leading-tight text-ink">
                <span className="ui text-ui tabular-nums text-ink-3">{i + 1}</span>
                {p.sectionTitles?.[s.key] ?? s.title}
              </h2>
              <Blocks blocks={numbered[s.key]} />
            </section>
          ))}

          <section id="skills-and-tools" aria-labelledby="skills-and-tools-h" className="scroll-mt-24 pb-14">
            <h2 id="skills-and-tools-h" className="mb-5 flex items-baseline gap-3 text-[1.625rem] leading-tight text-ink">
              <span className="ui text-ui tabular-nums text-ink-3">{sectionHeadings.length + 1}</span>
              Technical skills and tools
            </h2>
            <h3 className="ui text-ui font-medium text-ink">Methods</h3>
            <dl className="mt-3 grid max-w-[46rem] gap-x-6 gap-y-3 sm:grid-cols-2">
              {p.methods.map((m) => (
                <div key={m} className="border-t border-rule pt-2">
                  <dt className="ui text-ui text-ink">{methods[m].name}</dt>
                  <dd className="mt-0.5 text-[0.9375rem] leading-snug text-ink-2">{methods[m].description}</dd>
                </div>
              ))}
            </dl>
            <h3 className="ui mt-8 text-ui font-medium text-ink">Software</h3>
            <div className="mt-2">
              {p.tools.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {p.tools.map((t) => (
                    <MethodChip key={t}>{t}</MethodChip>
                  ))}
                </div>
              ) : (
                <div className="max-w-measure">
                  <Todo text="software and languages used in this project." />
                </div>
              )}
            </div>
            <h3 className="ui mt-8 text-ui font-medium text-ink">Skills demonstrated</h3>
            <ul className="mt-2 flex max-w-[46rem] flex-wrap gap-1.5">
              {p.skills.map((s) => (
                <li key={s}>
                  <MethodChip>{s}</MethodChip>
                </li>
              ))}
            </ul>
            {p.links && p.links.length > 0 && (
              <>
                <h3 className="ui mt-8 text-ui font-medium text-ink">Outputs</h3>
                <ul className="ui mt-2 space-y-1 text-ui">
                  {p.links.map((l) => (
                    <li key={l.label}>
                      {l.href ? (
                        <a href={l.href} className="link" target="_blank" rel="noopener noreferrer">
                          {l.label}
                        </a>
                      ) : (
                        <span className="text-ink">{l.label}</span>
                      )}
                      {l.note && <span className="text-ink-3"> ({l.note})</span>}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </div>

      {/* previous / next */}
      <nav aria-label="More projects" className="ui grid gap-4 border-t border-rule py-8 sm:grid-cols-2">
        <div>
          {prev && (
            <Link href={`/projects/${prev.slug}/`} className="group block">
              <span className="block text-caption text-ink-3">Previous project</span>
              <span className="block font-serif text-h3 text-ink group-hover:text-accent">{prev.title}</span>
            </Link>
          )}
        </div>
        <div className="sm:text-right">
          {next ? (
            <Link href={`/projects/${next.slug}/`} className="group block">
              <span className="block text-caption text-ink-3">Next project</span>
              <span className="block font-serif text-h3 text-ink group-hover:text-accent">{next.title}</span>
            </Link>
          ) : (
            <Link href="/#projects" className="group block">
              <span className="block text-caption text-ink-3">Back to</span>
              <span className="block font-serif text-h3 text-ink group-hover:text-accent">All projects</span>
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-ink-3">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  );
}
