"use client";

import { useEffect, useState } from "react";

/** Sticky in-page contents with the current section highlighted. */
export function ProjectToc({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  return (
    <nav aria-label="On this page" className="ui">
      <p className="text-caption text-ink-3">On this page</p>
      <ol className="mt-2 space-y-1 border-l border-rule">
        {items.map((it, i) => (
          <li key={it.id}>
            <a
              href={`#${it.id}`}
              aria-current={active === it.id ? "location" : undefined}
              className={`-ml-px flex gap-2 border-l py-1 pl-3 text-caption transition-colors ${
                active === it.id ? "border-accent text-ink" : "border-transparent text-ink-2 hover:text-ink"
              }`}
            >
              <span className="tabular-nums text-ink-3">{i + 1}</span>
              <span>{it.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
