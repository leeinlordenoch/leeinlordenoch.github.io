import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="ui mt-24 border-t border-rule">
      <div className="mx-auto grid max-w-page gap-4 px-5 py-10 text-caption text-ink-3 sm:px-8 md:grid-cols-12">
        <p className="md:col-span-3">
          © {new Date().getFullYear()} {site.name}
        </p>
        <p className="max-w-[46rem] md:col-span-7">
          Figures labelled illustrative use synthetic data, analytical solutions or simplified models. They show methods, not
          research results. Project results appear only where labelled as such.
        </p>
        <p className="md:col-span-2 md:text-right">Updated {site.lastUpdated}</p>
      </div>
    </footer>
  );
}
