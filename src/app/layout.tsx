import type { Metadata, Viewport } from "next";
import "@fontsource-variable/source-serif-4/standard.css";
import "@fontsource-variable/source-serif-4/standard-italic.css";
import "@fontsource-variable/hanken-grotesk/wght.css";
import "katex/dist/katex.min.css";
import "./globals.css";
import { site } from "@/content/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Providers } from "@/components/layout/Providers";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}, computational engineering portfolio`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  authors: [{ name: site.fullName }],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name}, computational engineering portfolio`,
    description: site.description,
    url: "/",
    locale: "en_GB",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Stress contours around a hole in a plate, with the heading Engineering problems. Computational solutions." }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#fbfcfd",
  width: "device-width",
  initialScale: 1,
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.fullName,
  alternateName: site.name,
  jobTitle: "PhD researcher in Engineering",
  affiliation: { "@type": "CollegeOrUniversity", name: "University of Cambridge" },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Imperial College London" },
    { "@type": "CollegeOrUniversity", name: "University of Cambridge" },
  ],
  url: site.url,
  sameAs: [site.contact.linkedin, site.contact.github, site.contact.googleScholar, site.contact.orcid].filter(Boolean),
  knowsAbout: [
    "Finite element analysis",
    "Structural optimisation",
    "Gaussian process regression",
    "Uncertainty quantification",
    "Structural reliability",
    "Mixed-integer linear programming",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-screen flex-col">
        <a
          href="#main"
          className="ui sr-only z-50 rounded-md bg-ink px-3 py-2 text-ui text-paper focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <Providers>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </Providers>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      </body>
    </html>
  );
}
