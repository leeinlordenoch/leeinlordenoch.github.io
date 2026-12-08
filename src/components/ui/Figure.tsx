import type { FigureKind, GalleryItem } from "@/lib/types";
import { site } from "@/content/site";
import { RichText } from "./RichText";

export const kindLabel: Record<FigureKind, string> = {
  conceptual: "Conceptual diagram",
  illustrative: "Illustrative, synthetic data",
  schematic: "Schematic, not to scale",
  result: "Project result",
};

/** Figure frame with a numbered caption and an explicit statement of what the figure is. */
export function Figure({
  n,
  kind,
  caption,
  children,
  interactive,
}: {
  n?: number;
  kind: FigureKind;
  caption: string;
  children: React.ReactNode;
  interactive?: boolean;
}) {
  return (
    <figure className="my-2">
      <div className="rounded-md border border-rule bg-white p-4 sm:p-6">{children}</div>
      <figcaption className="ui mt-3 max-w-[46rem] text-caption text-ink-2">
        {n !== undefined && <span className="mr-1.5 font-semibold text-ink">Figure {n}.</span>}
        <KindTag kind={kind} interactive={interactive} />
        <RichText text={caption} />
      </figcaption>
    </figure>
  );
}

export function KindTag({ kind, interactive, label }: { kind: FigureKind; interactive?: boolean; label?: string }) {
  const text = label ?? kindLabel[kind];
  const tone =
    kind === "result" ? "border-accent/40 text-accent-deep" : "border-rule-strong text-ink-2";
  return (
    <span className={`mr-1.5 inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-px align-[1px] text-[0.6875rem] ${tone}`}>
      {interactive && (
        <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden>
          <circle cx="5" cy="5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="5" cy="5" r="1.2" fill="currentColor" />
        </svg>
      )}
      {interactive ? `Interactive. ${text}` : text}
    </span>
  );
}

/** Block-level placeholder for missing material. */
export function Todo({ text }: { text: string }) {
  if (!site.showPlaceholders) return null;
  return (
    <div className="ui rounded-md border border-dashed border-[#c9a24a] bg-[#fffaf0] px-4 py-3 text-caption text-[#6b4f12]">
      <span className="font-semibold">To supply: </span>
      <RichText text={text.replace(/^\[TO SUPPLY:\s*/, "").replace(/\]$/, "")} />
    </div>
  );
}

/** A row of images; empty slots render as labelled placeholders. */
export function Gallery({ items, caption, numbers }: { items: GalleryItem[]; caption?: string; numbers?: (number | undefined)[] }) {
  const numbered = items.map((item, i) => ({ item, n: numbers?.[i] }));
  const visible = site.showPlaceholders ? numbered : numbered.filter((x) => x.item.src);
  if (visible.length === 0) return null;
  return (
    <figure className="my-2">
      <div className={`grid gap-4 ${visible.length > 2 ? "sm:grid-cols-3" : visible.length === 2 ? "sm:grid-cols-2" : ""}`}>
        {visible.map(({ item, n }) => (
          <div key={item.caption}>
            {item.src ? (
              item.src.toLowerCase().endsWith(".mp4") ? (
                <video
                  src={item.src}
                  aria-label={item.alt}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="block w-full rounded-md border border-rule bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.src} alt={item.alt} className="block w-full rounded-md border border-rule bg-white" loading="lazy" />
              )
            ) : (
              <div className="ui flex aspect-[4/3] items-center justify-center rounded-md border border-dashed border-[#c9a24a] bg-[#fffaf0] p-4 text-center text-caption text-[#6b4f12]">
                <span>
                  <span className="block font-semibold">Image to supply</span>
                  {item.alt}
                </span>
              </div>
            )}
            <p className="ui mt-2 text-caption text-ink-2">
              {n !== undefined && <span className="mr-1.5 font-semibold text-ink">Figure {n}.</span>}
              {item.src && item.kind && <KindTag kind={item.kind} />}
              <RichText text={item.caption} />
            </p>
          </div>
        ))}
      </div>
      {caption && <figcaption className="ui mt-2 text-caption text-ink-2"><RichText text={caption} /></figcaption>}
    </figure>
  );
}
