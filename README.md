# Enoch Lee: computational engineering portfolio

Personal portfolio website built with Next.js, React, TypeScript, Tailwind CSS and Framer Motion.
It is exported as a static site, so it is fast, needs no server and is hosted free on GitHub Pages at <https://leeinlordenoch.github.io>.

- **Homepage**: hero, selected projects, about, research and publications, technical skills (with a methods index), education and experience, contact.
- **Project pages** (`/projects/<slug>/`): an eight-part structure for every project: overview, engineering problem, methodology and theory, computational implementation, results, engineering implications, and technical skills and tools.
- **Interactive figures** that run in the browser:
  - stress field around a hole in a plate (Kirsch analytical solution) on the homepage;
  - Gaussian process regression with a reliability read-out (projects 1 and 2);
  - truss layout optimisation with steel and timber, solved as a linear programme with GLPK (project 3).

Every figure is labelled with what it is: conceptual diagram, schematic, illustrative (synthetic data or an analytical solution), or project result. No research results are invented anywhere on the site.

---

## 1. Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer (the LTS version is fine).

```bash
npm install        # first time only
npm run dev        # start the development server
```

Open <http://localhost:3000>. Pages reload as you edit files.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Builds the static site into `out/` |
| `npm start` | Serves the built `out/` folder locally, to check the production version |
| `npm run check` | Type-checks, lints and builds; run this before pushing |
| `npm run placeholders` | Lists every placeholder still waiting for content |

## 2. How the site is published

The live site is **<https://leeinlordenoch.github.io>**, hosted on GitHub Pages.

Publishing is automatic. Every push to the `main` branch runs `.github/workflows/deploy.yml`, which installs the
dependencies, builds the static site and publishes the `out/` folder. Progress and any errors appear in the
repository's **Actions** tab; a deploy takes about two minutes.

Settings this relies on (already done):

- The repository is named `leeinlordenoch.github.io` and is public (required for Pages on a free account).
- **Settings → Pages → Source** is set to **GitHub Actions**.

To edit and publish from your own computer:

```bash
git pull                 # get the latest version
npm install              # first time, or after dependencies change
npm run dev              # preview at http://localhost:3000 while editing
npm run check            # type-check, lint and build before publishing
git add -A && git commit -m "Describe the change" && git push
```

You can also edit a file directly on github.com (open it and click the pencil icon); committing the change publishes it.

**Custom domain (optional):** in **Settings → Pages → Custom domain**, enter the domain and follow GitHub's DNS
instructions. Then change `NEXT_PUBLIC_SITE_URL` in `.github/workflows/deploy.yml` and the fallback `url` in
`src/content/site.ts` to the new address.

**Other hosts:** `npm run build` produces plain HTML, CSS and JavaScript in `out/`, which any static host can serve.
Vercel also works: import the repository at <https://vercel.com>, keep the default settings, and set
`NEXT_PUBLIC_SITE_URL` to the Vercel address. Use one host only, so there is a single address to share.

## 3. Project structure

```
public/
  cv/Enoch-Lee-CV.pdf          CV served by every "Download CV" button
  images/enoch-lee.jpg         portrait
  images/projects/<slug>/      project figures (add your own here)
  og.png                       image shown when the link is shared
scripts/
  list-placeholders.mjs        report of missing content (npm run placeholders)
src/
  app/
    layout.tsx                 page shell, fonts, metadata, structured data
    page.tsx                   homepage (order of sections)
    projects/[slug]/page.tsx   project page template
    sitemap.ts, robots.ts      search engine files
    globals.css                colours, type scale and base styles
  content/                     ← all text lives here
    site.ts                    name, hero text, contact links, CV path, placeholder switch
    profile.ts                 about, timeline, publications, patents, awards, skills
    methods.ts                 registry of numerical and research methods
    projects/                  one file per project, plus index.ts
  components/
    home/                      homepage sections
    project/                   project page pieces (content blocks, contents list)
    layout/                    header, footer, section layout, buttons
    ui/                        figure frame, placeholders, text with maths
    viz/                       technical figures and interactive demos
  lib/
    types.ts                   content types (what a project file can contain)
    kirsch.ts, gp.ts, groundStructure.ts, math.ts   numerical code behind the figures
    colors.ts                  colours used inside figures
```

## 4. Updating content

All text is in `src/content/`. You should not need to touch components to update the site.

### Personal details, contact links and CV

- Contact links, hero text and the CV path: `src/content/site.ts`. Fill in `github`, `googleScholar` and `orcid` when you have them; empty links are hidden or shown as placeholders.
- New CV: replace `public/cv/Enoch-Lee-CV.pdf` with a file of the same name.
- New portrait: replace `public/images/enoch-lee.jpg` (portrait orientation, 4:5).
- About text, timeline, publications, patents, awards and skills: `src/content/profile.ts`.
- Software and languages: the `tools` list in `profile.ts`. List only tools you are happy to be assessed on.

### Editing a project

Open its file in `src/content/projects/`. Each section (`overview`, `problem`, `methodology`, `implementation`, `results`, `implications`) is a list of blocks:

```ts
{ type: "p", text: "A paragraph. Supports **bold**, *italic*, $\\sigma_y$ maths and [links](https://example.com)." }
{ type: "list", items: ["First point", "Second point"], ordered: true }
{ type: "math", tex: "P_f = \\Pr[g(\\mathbf{X}) \\le 0]" }          // numbered equation
{ type: "image", src: "/images/projects/<slug>/mesh.png", alt: "…", caption: "…", kind: "result" }
{ type: "gallery", items: [{ src: "/images/…", alt: "…", caption: "…", kind: "result" }] }
{ type: "figure", visual: "gp-reliability-demo", kind: "illustrative", caption: "…" }  // built-in figure
{ type: "defs", items: [{ term: "$a_i$", text: "Area of member i" }] }
{ type: "note", title: "…", text: "…" }
{ type: "todo", text: "[TO SUPPLY: what is missing]" }             // placeholder box
```

Notes:

- In TypeScript strings, LaTeX backslashes are doubled: write `\\sigma`, not `\sigma`.
- Figures and equations are numbered automatically, so refer to them in the text as "the figure below" rather than by number.
- `kind` says what a figure is and is printed in its caption: `"result"` for real project output, `"illustrative"` for synthetic data or simplified models, `"conceptual"` for diagrams, `"schematic"` for drawings. Use `"result"` only for genuine results.
- `methods` lists ids from `src/content/methods.ts`. They drive the "Technical skills and tools" section and the methods index on the homepage. Add a method to the registry first if it is not there.
- `tools` lists software. An empty list shows a placeholder.

### Adding figures and images

1. Save the image as `public/images/projects/<slug>/<name>.png`.
2. Add an `image` block where it belongs, or fill in the `src` of an existing gallery slot:

```ts
{ src: "/images/projects/weldless-pile-connector/stress-contours.png",
  alt: "Von Mises stress contours in the connector at the ultimate load",
  caption: "Von Mises stress at the governing load case.",
  kind: "result" }
```

Gallery slots without `src` appear as dashed "Image to supply" boxes until they are filled.

### Adding a new project

1. Copy an existing file in `src/content/projects/`, rename it and change `slug`, `title` and the content.
2. Import it in `src/content/projects/index.ts` and add it to the `all` list.
3. Set `order` (homepage position) and `tier`: `"featured"` for a full row with a thumbnail, `"secondary"` for the compact "Other research" list.
4. For a featured project, choose a `thumbnail` (`gp`, `bolt`, `truss`, `pile`, `interviews`, `tds`) or add a new one in `components/viz/StaticFigures.tsx`.
5. Add a short column label for the methods index in `components/home/Skills.tsx` (`shortTitle`).

The project page, homepage entry, previous/next links and sitemap update automatically.

### Placeholders

Missing material is marked with `[TO SUPPLY: …]` (inline) or a `todo` block, both shown as dashed amber boxes.

- `npm run placeholders` lists every one, with file and line number.
- To hide all of them at once (for example before sending the link to an employer while some sections are still incomplete), set `showPlaceholders: false` in `src/content/site.ts`.

## 5. Design notes

- **Palette:** cool off-white paper `#fbfcfd`, navy-charcoal ink `#142033`, one accent blue `#2756a8`. Inside figures, a single-hue blue ramp encodes magnitude, red `#b4372f` marks only failure regions, and the steel/timber pair (`#2a5c9e` / `#b07a2a`) marks only materials. The pairs were checked for colour-vision deficiency.
- **Type:** Source Serif 4 for headings and prose, Hanken Grotesk for interface text, captions and figure labels. Maths is rendered with KaTeX at build time.
- **Layout:** report-style side headings on the homepage; numbered sections, numbered figures and equations, and a sticky contents list on project pages.
- **Motion:** one load-in animation on the homepage figure; everything else moves only in response to input. Reduced-motion settings are respected.
- **Accessibility:** skip link, visible focus states, keyboard-operable controls (every interactive figure has slider equivalents), text alternatives on figures, sufficient contrast.

## 6. About the interactive figures

The numerical code is in `src/lib/` and is short enough to read:

- `kirsch.ts`: closed-form Kirsch solution for a plate with a circular hole under any remote plane stress, evaluated on a structured O-grid mesh. Peak von Mises stress is 3σ₀ (uniaxial), 2σ₀ (equal biaxial) and 4τ (pure shear).
- `gp.ts`: Gaussian process regression with a squared-exponential kernel (Cholesky factorisation), and type-II maximum likelihood by grid search.
- `groundStructure.ts`: ground structure generation and the plastic multi-material layout LP, solved with [glpk.js](https://github.com/jvail/glpk.js) (GLPK compiled to WebAssembly, running in a web worker and loaded only on the truss page).

These are teaching models built for the site. They are not the models used in the research projects, and the pages say so.
