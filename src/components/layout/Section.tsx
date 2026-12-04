/**
 * Homepage section with a side-head: the heading sits in a narrow left column
 * on wide screens, as in a technical report, and above the content on narrow ones.
 */
export function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-page scroll-mt-20 px-5 sm:px-8">
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 border-t border-rule pt-10 pb-16 md:grid-cols-12 md:pt-12 md:pb-20">
        <div className="md:col-span-3">
          <h2 id={`${id}-title`} className="text-[1.75rem] leading-tight text-ink md:sticky md:top-24">
            {title}
          </h2>
        </div>
        <div className="min-w-0 md:col-span-9">
          {intro && <div className="mb-8 max-w-measure text-lede text-ink-2">{intro}</div>}
          {children}
        </div>
      </div>
    </section>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  download,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary";
  download?: boolean;
}) {
  const cls =
    variant === "primary"
      ? "bg-ink text-paper hover:bg-accent-deep border-ink"
      : "bg-transparent text-ink border-rule-strong hover:border-ink";
  return (
    <a
      href={href}
      download={download}
      className={`ui inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-ui transition-colors ${cls}`}
    >
      {children}
    </a>
  );
}

export function MethodChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="ui inline-block rounded-[3px] bg-plate px-2 py-0.5 text-caption text-ink-2">{children}</span>
  );
}
