/**
 * Site-wide settings and personal details.
 * Edit this file to change contact links, the CV file or the hero text.
 */

export const site = {
  name: "Enoch Lee",
  fullName: "In Lord (Enoch) Lee",
  role: "PhD researcher in Engineering, University of Cambridge",
  college: "King's College",

  /**
   * Public URL of the deployed site, used for link previews, the sitemap and
   * search engines. Set NEXT_PUBLIC_SITE_URL in Vercel (or edit the fallback)
   * once you know your address, e.g. https://enoch-lee.vercel.app
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://enoch-lee-portfolio.vercel.app",

  description:
    "Computational engineering portfolio of Enoch Lee, PhD researcher at the University of Cambridge: finite element analysis, structural optimisation, probabilistic machine learning and structural reliability.",

  hero: {
    heading: ["Engineering problems.", "Computational solutions."],
    subheading:
      "I develop computational methods that bridge engineering mechanics, numerical simulation and data-driven design.",
    intro:
      "I am an engineering researcher at the University of Cambridge, interested in developing computational tools and data-driven methodologies for solving complex engineering problems. My work spans finite element analysis, structural optimisation, probabilistic machine learning and engineering reliability.",
  },

  contact: {
    email: "leeinlordenoch@gmail.com",
    linkedin: "https://www.linkedin.com/in/leeinlordenoch/",
    /** Leave empty until you have a public GitHub profile; the link is hidden while empty. */
    github: "" as string,
    googleScholar: "" as string,
    orcid: "" as string,
  },

  /** File in `public/cv/`. Replace the PDF to update the CV. */
  cv: "/cv/Enoch-Lee-CV.pdf",

  /** Portrait in `public/images/`. */
  portrait: "/images/enoch-lee.jpg",

  /**
   * Placeholders are highlighted boxes marking missing material, e.g. figures
   * still to be supplied. Set to false to hide every block-level placeholder
   * (inline [TO SUPPLY] notes are hidden too) before sending the link out.
   */
  showPlaceholders: true as boolean,

  lastUpdated: "December 2026",
} as const;
