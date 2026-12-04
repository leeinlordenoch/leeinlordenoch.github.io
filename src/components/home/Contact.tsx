import { site } from "@/content/site";
import { Section, ButtonLink } from "@/components/layout/Section";
import { Todo } from "@/components/ui/Figure";
import { RichText } from "@/components/ui/RichText";

export function Contact() {
  const { email, linkedin, github } = site.contact;
  return (
    <Section id="contact" title="Contact">
      <div className="max-w-measure">
        <p className="text-lede text-ink">
          I am interested in internships in data science, computational engineering, finite element analysis and simulation,
          and research engineering.
        </p>
        <p className="mt-3 text-ink-2">
          <RichText text="Availability: [TO SUPPLY: dates, e.g. summer 2027, and preferred locations]." />
        </p>
      </div>

      <dl className="ui mt-8 grid max-w-[40rem] grid-cols-[7rem_1fr] gap-y-3 text-ui">
        <dt className="text-ink-3">Email</dt>
        <dd>
          <a href={`mailto:${email}`} className="link">
            {email}
          </a>
        </dd>
        <dt className="text-ink-3">LinkedIn</dt>
        <dd>
          <a href={linkedin} className="link" target="_blank" rel="noopener noreferrer">
            {linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
          </a>
        </dd>
        <dt className="text-ink-3">GitHub</dt>
        <dd>
          {github ? (
            <a href={github} className="link" target="_blank" rel="noopener noreferrer">
              {github.replace(/^https?:\/\//, "")}
            </a>
          ) : (
            <Todo text="GitHub profile link (set contact.github in src/content/site.ts)." />
          )}
        </dd>
      </dl>

      <div className="mt-8">
        <ButtonLink href={site.cv} download>
          Download CV (PDF)
        </ButtonLink>
      </div>
    </Section>
  );
}
