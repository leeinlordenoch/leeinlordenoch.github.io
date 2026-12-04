import Link from "next/link";
import { patents, publications } from "@/content/profile";
import { site } from "@/content/site";
import { Section } from "@/components/layout/Section";
import { Todo } from "@/components/ui/Figure";

export function Research() {
  const profiles = [
    { label: "Google Scholar", href: site.contact.googleScholar },
    { label: "ORCID", href: site.contact.orcid },
  ].filter((p) => p.href);

  return (
    <Section id="research" title="Research and publications">
      <div className="max-w-measure">
        <h3 className="ui text-ui font-medium text-ink-3">Doctoral research</h3>
        <p className="mt-3">
          Uncertainty quantification for trustworthy data-driven approaches to structural design, with application to
          cold-formed steel. Supervised by Dr Jurgen Becque in the Department of Engineering, University of Cambridge. The
          research combines probabilistic machine learning with structural reliability theory so that predictions from
          data-driven models can be used in design with a quantified level of safety.
        </p>
        <p className="ui mt-3 text-ui">
          <Link href="/projects/data-driven-structural-reliability/" className="link">
            Data-driven structural design and reliability
          </Link>
          <span className="text-ink-3"> and </span>
          <Link href="/projects/bolted-connection-ml/" className="link">
            machine learning for bolted connections
          </Link>
        </p>
      </div>

      <h3 className="ui mt-12 text-ui font-medium text-ink-3">Publications</h3>
      <ol className="mt-3 space-y-4">
        {publications.map((p) => (
          <li key={p.title} className="max-w-measure border-l-2 border-rule pl-4">
            <p>
              {p.authors.split("Lee, I.L.").map((part, i, arr) => (
                <span key={i}>
                  {part}
                  {i < arr.length - 1 && <strong className="font-semibold">Lee, I.L.</strong>}
                </span>
              ))}{" "}
              ({p.year}). {p.title}. <em>{p.venue}</em>.
            </p>
            <p className="ui mt-1 text-caption text-ink-3">
              {p.status}.{" "}
              <Link href={`/projects/${p.project}/`} className="link">
                Related project
              </Link>
            </p>
          </li>
        ))}
      </ol>

      <h3 className="ui mt-12 text-ui font-medium text-ink-3">Patents</h3>
      <ul className="mt-3 divide-y divide-rule border-y border-rule">
        {patents.map((p) => (
          <li key={p.number} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[1fr_auto]">
            <span>
              <span className="block text-ink">{p.title}</span>
              <span className="ui block text-caption text-ink-2">{p.kind}</span>
            </span>
            <span className="ui self-center text-ui tabular-nums text-ink">{p.number}</span>
          </li>
        ))}
      </ul>
      <p className="ui mt-2 text-caption text-ink-3">
        Arising from the connector developed during my internship at Asia Infrastructure Solutions.{" "}
        <Link href="/projects/weldless-pile-connector/" className="link">
          Related project
        </Link>
      </p>

      <div className="mt-10">
        {profiles.length > 0 ? (
          <p className="ui text-ui">
            {profiles.map((p, i) => (
              <span key={p.label}>
                {i > 0 && <span className="text-ink-3">, </span>}
                <a href={p.href} className="link" target="_blank" rel="noopener noreferrer">
                  {p.label}
                </a>
              </span>
            ))}
          </p>
        ) : (
          <Todo text="Google Scholar or ORCID profile links, if you have them (set in src/content/site.ts)." />
        )}
      </div>
    </Section>
  );
}
