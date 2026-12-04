import Image from "next/image";
import { about } from "@/content/profile";
import { site } from "@/content/site";
import { Section } from "@/components/layout/Section";

const education = [
  { degree: "PhD in Engineering", place: "University of Cambridge, King's College", years: "2024 – present" },
  { degree: "MPhil in Engineering for Sustainable Development", place: "University of Cambridge", years: "2023 – 2024" },
  { degree: "MEng Civil Engineering, First-class honours", place: "Imperial College London", years: "2019 – 2023" },
];

const experience = [
  { role: "Summer intern, finite element modelling", place: "Asia Infrastructure Solutions, Hong Kong", years: "2023" },
  { role: "Summer exchange research intern, optimisation", place: "Massachusetts Institute of Technology", years: "2022" },
  { role: "Undergraduate researcher, numerical modelling", place: "Imperial College London", years: "2022" },
];

export function About() {
  return (
    <Section id="about" title="About">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
        <div className="max-w-[13rem]">
          <Image
            src={site.portrait}
            alt={`Portrait of ${site.name}`}
            width={480}
            height={600}
            className="block h-auto w-full rounded-md border border-rule"
            priority={false}
          />
          <p className="ui mt-2 text-caption text-ink-3">{site.fullName}</p>
        </div>
        <div className="max-w-measure space-y-4">
          {about.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
        </div>
      </div>

      <dl className="mt-12 grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {about.pillars.map((p) => (
          <div key={p.title} className="border-t border-rule pt-3">
            <dt className="ui text-ui font-medium text-ink">{p.title}</dt>
            <dd className="mt-1 text-[0.9375rem] leading-relaxed text-ink-2">{p.text}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-12 grid gap-x-10 gap-y-8 md:grid-cols-2">
        <CompactList title="Education" rows={education.map((e) => ({ a: e.degree, b: e.place, c: e.years }))} />
        <CompactList title="Research and industry" rows={experience.map((e) => ({ a: e.role, b: e.place, c: e.years }))} />
      </div>
    </Section>
  );
}

function CompactList({ title, rows }: { title: string; rows: { a: string; b: string; c: string }[] }) {
  return (
    <div>
      <h3 className="ui text-ui font-medium text-ink-3">{title}</h3>
      <ul className="mt-3 space-y-3">
        {rows.map((r) => (
          <li key={r.a} className="grid grid-cols-[1fr_auto] gap-x-4">
            <span>
              <span className="block text-[0.9375rem] leading-snug text-ink">{r.a}</span>
              <span className="ui block text-caption text-ink-2">{r.b}</span>
            </span>
            <span className="ui text-caption tabular-nums text-ink-3">{r.c}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
