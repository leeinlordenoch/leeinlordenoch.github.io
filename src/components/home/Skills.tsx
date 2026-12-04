import Link from "next/link";
import { methodCategories, methods, type MethodId } from "@/content/methods";
import { projects } from "@/content/projects";
import { skillGroups, tools, toolsToSupply } from "@/content/profile";
import { Section } from "@/components/layout/Section";
import { Todo } from "@/components/ui/Figure";

/** Short column labels for the methods index. */
const shortTitle: Record<string, string> = {
  "data-driven-structural-reliability": "Reliability",
  "bolted-connection-ml": "Bolted connections",
  "timber-steel-truss-optimisation": "Truss optimisation",
  "weldless-pile-connector": "Pile connector",
  "social-sustainability-bio-inspired-construction": "Bio-inspired",
  "hydrogen-trapping-model": "Hydrogen trapping",
};

export function Skills() {
  return (
    <Section id="skills" title="Technical skills">
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {skillGroups.map((g) => (
          <SkillGroup key={g.title} title={g.title} items={g.items} />
        ))}
      </div>

      <div className="mt-12 grid gap-x-10 gap-y-6 border-t border-rule pt-6 sm:grid-cols-2">
        <div>
          <h3 className="ui text-ui font-medium text-ink">Languages and software</h3>
          <ul className="mt-2 space-y-1.5">
            {tools.map((t) => (
              <li key={t.name} className="ui text-ui">
                <span className="text-ink">{t.name}</span>
                <span className="text-ink-3">, {t.context.charAt(0).toLowerCase() + t.context.slice(1)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3">
            <Todo text={toolsToSupply} />
          </div>
        </div>
        <div>
          <h3 className="ui text-ui font-medium text-ink">Certification</h3>
          <p className="ui mt-2 text-ui text-ink">
            DataCamp Associate Data Scientist <span className="text-ink-3">(2024, valid to 2027)</span>
          </p>
        </div>
      </div>

      <MethodsIndex />
    </Section>
  );
}

/** Reusable skill category block. */
export function SkillGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="border-t border-rule pt-3">
      <h3 className="ui text-ui font-medium text-ink">{title}</h3>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem] text-ink-2">
        {items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Methods × projects matrix, generated from the project files, so it shows
 * where each numerical method has actually been used.
 */
function MethodsIndex() {
  const used = new Set(projects.flatMap((p) => p.methods));
  const rows = methodCategories
    .map((cat) => ({
      cat,
      ids: (Object.keys(methods) as MethodId[]).filter((id) => methods[id].category === cat && used.has(id)),
    }))
    .filter((r) => r.ids.length > 0);

  return (
    <div className="mt-14">
      <h3 className="text-h3 text-ink">Where each method is used</h3>
      <p className="mt-2 max-w-measure text-[0.9375rem] text-ink-2">
        Numerical, statistical and research methods, mapped to the projects in which I have applied them.
      </p>
      <p className="ui mt-4 text-caption text-ink-3 md:hidden">Scroll the table sideways to see every project.</p>
      <div className="relative mt-3 overflow-x-auto md:mt-5">
        <table className="ui w-full min-w-[44rem] border-collapse text-caption">
          <caption className="sr-only">Methods used in each project</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[38%] pb-2 text-left font-normal text-ink-3">
                Method
              </th>
              {projects.map((p) => (
                <th key={p.slug} scope="col" className="px-1 pb-2 text-center align-bottom font-normal leading-tight">
                  <Link href={`/projects/${p.slug}/`} className="text-ink-2 hover:text-accent">
                    {shortTitle[p.slug] ?? p.title}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          {rows.map((r) => (
            <tbody key={r.cat}>
              <tr>
                <th colSpan={projects.length + 1} scope="colgroup" className="border-b border-rule pt-4 pb-1 text-left font-medium text-ink">
                  {r.cat}
                </th>
              </tr>
              {r.ids.map((id) => (
                <tr key={id} className="border-b border-rule/70 hover:bg-plate">
                  <th scope="row" className="py-1.5 pr-3 text-left font-normal text-ink-2" title={methods[id].description}>
                    {methods[id].name}
                  </th>
                  {projects.map((p) => {
                    const on = (p.methods as string[]).includes(id);
                    return (
                      <td key={p.slug} className="text-center">
                        {on ? (
                          <span className="inline-block h-2 w-2 rounded-full bg-accent" role="img" aria-label="Used" />
                        ) : (
                          <span className="sr-only">Not used</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}
