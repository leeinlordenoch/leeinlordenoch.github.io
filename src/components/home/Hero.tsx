import { site } from "@/content/site";
import { ButtonLink } from "@/components/layout/Section";
import { StressField } from "@/components/viz/StressField";
import { KindTag } from "@/components/ui/Figure";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="mx-auto max-w-page px-5 pt-10 pb-16 sm:px-8 md:pt-14 lg:pb-24">
      <p className="ui text-ui text-ink-2">
        {site.name}, {site.role}
      </p>
      <h1
        id="hero-title"
        className="mt-4 text-[2.75rem] leading-[1.02] tracking-[-0.022em] text-ink sm:text-[3.75rem] lg:text-[4.75rem]"
      >
        {site.hero.heading.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </h1>

      <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-10 lg:mt-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="max-w-[34rem] text-lede text-ink">{site.hero.subheading}</p>
          <p className="mt-5 max-w-[34rem] text-ink-2">{site.hero.intro}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <ButtonLink href="#projects">Explore projects</ButtonLink>
            <ButtonLink href="#research" variant="secondary">
              Research and publications
            </ButtonLink>
            <a
              href={site.cv}
              download
              className="ui inline-flex items-center gap-2 px-1 py-2.5 text-ui text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="shrink-0">
                <path
                  d="M7 1.5 V9 M3.8 6 L7 9.2 L10.2 6 M2 12.5 H12"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Download CV (PDF)
            </a>
          </div>
        </div>

        <figure className="lg:col-span-7">
          <div className="rounded-md border border-rule bg-white p-4 sm:p-5">
            <StressField />
          </div>
          <figcaption className="ui mt-3 text-caption text-ink-2">
            <KindTag kind="illustrative" interactive label="Analytical solution, not a project result" />
            Plate with a circular hole under remote loading. Von Mises stress from the Kirsch analytical solution, drawn on a
            finite-element-style mesh with displacements exaggerated. Choose a load case, or move the pointer over the plate to
            read values.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
