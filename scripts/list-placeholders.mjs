#!/usr/bin/env node
/**
 * Lists every placeholder still in the content, so you can see what is left
 * to supply before sending the site out.
 *
 *   npm run placeholders
 *
 * It reports:
 *   - inline markers:      [TO SUPPLY: ...]
 *   - placeholder blocks:  { type: "todo", ... }
 *   - empty image slots:   gallery items without a `src`
 *   - empty software lists: tools: [] in a project file
 *   - empty contact links: github / googleScholar / orcid in site.ts
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const dirs = ["src/content", "src/components/home", "src/components/project"];
const files = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f)) files.push(p);
  }
};
dirs.forEach((d) => walk(join(root, d)));

const found = [];
for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    const rel = relative(root, file);
    const inline = line.match(/\[TO SUPPLY:([^\]]*)\]/);
    if (inline) found.push([rel, i + 1, inline[1].trim()]);
    else if (/type:\s*"todo"/.test(line) && !/\[TO SUPPLY/.test(lines[i + 1] ?? ""))
      found.push([rel, i + 1, line.trim().slice(0, 120)]);
    else if (/\{\s*alt:\s*"[^"]*",\s*caption:/.test(line) && !/src:/.test(line))
      found.push([rel, i + 1, "Image slot: " + line.match(/alt:\s*"([^"]*)"/)[1]]);
    else if (/^\s*tools:\s*\[\]/.test(line)) found.push([rel, i + 1, "Software list is empty"]);
    else if (/^\s*(github|googleScholar|orcid):\s*""/.test(line))
      found.push([rel, i + 1, "Empty link: " + line.trim().split(":")[0]]);
  });
}

if (found.length === 0) {
  console.log("No placeholders left.");
} else {
  let last = "";
  for (const [file, line, text] of found) {
    if (file !== last) {
      console.log(`\n${file}`);
      last = file;
    }
    console.log(`  ${String(line).padStart(4)}  ${text}`);
  }
  console.log(`\n${found.length} placeholders.`);
}
