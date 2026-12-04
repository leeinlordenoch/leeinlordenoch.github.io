import katex from "katex";
import { Fragment } from "react";
import { site } from "@/content/site";

/**
 * Renders the small inline syntax used in content files:
 *   **bold**  *italic*  $inline maths$  [label](https://url)  [TO SUPPLY: note]
 * Maths is rendered to HTML at build time with KaTeX, so no maths JavaScript
 * reaches the browser.
 */
const TOKEN = /(\$[^$]+\$)|(\*\*[^*]+\*\*)|(\*[^*\s][^*]*\*)|(\[TO SUPPLY:[^\]]*\])|(\[[^\]]+\]\([^)\s]+\))/g;

export function RichText({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(TOKEN)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(text.slice(last, idx));
    const [tok] = m;
    if (m[1]) {
      out.push(<InlineMath key={key++} tex={tok.slice(1, -1)} />);
    } else if (m[2]) {
      out.push(
        <strong key={key++}>
          <RichText text={tok.slice(2, -2)} />
        </strong>,
      );
    } else if (m[3]) {
      out.push(
        <em key={key++}>
          <RichText text={tok.slice(1, -1)} />
        </em>,
      );
    } else if (m[4]) {
      if (site.showPlaceholders) {
        out.push(
          <mark key={key++} className="todo-inline" title="Placeholder: material to be supplied">
            {tok.slice(1, -1)}
          </mark>,
        );
      }
    } else if (m[5]) {
      const label = tok.slice(1, tok.indexOf("]("));
      const href = tok.slice(tok.indexOf("](") + 2, -1);
      const external = /^https?:/.test(href);
      out.push(
        <a key={key++} href={href} className="link" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {label}
        </a>,
      );
    }
    last = idx + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return (
    <>
      {out.map((n, i) => (
        <Fragment key={i}>{n}</Fragment>
      ))}
    </>
  );
}

export function InlineMath({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, { throwOnError: false, output: "htmlAndMathml" });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

export function DisplayMath({ tex }: { tex: string }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: true, output: "htmlAndMathml" });
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}

/** True if a string contains a placeholder marker. */
export const hasTodo = (s: string) => s.includes("[TO SUPPLY");
