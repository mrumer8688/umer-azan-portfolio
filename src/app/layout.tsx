import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import SiteBackground from "@/components/SiteBackground";
import ScrollEffects from "@/components/ScrollEffects";
import { site } from "@/data/site";

// Poppins (latin subset) served by next/font: preloaded, and with a metric-matched fallback
// so text does not reflow when the web font arrives (this was the mobile layout shift).
const poppins = localFont({
  src: [
    { path: "./fonts/poppins-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/poppins-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./fonts/poppins-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "./fonts/poppins-latin-700-normal.woff2", weight: "700", style: "normal" },
    { path: "./fonts/poppins-latin-800-normal.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
  variable: "--font-poppins",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.role}`, template: `%s | ${site.brand}` },
  description: site.description,
  keywords: ["Umer Azan", "Front-End Developer", "React.js", "Next.js", "Node.js", "Express.js", "MongoDB", "MERN stack", "Bahawalpur", "Web Developer", "Portfolio"],
  authors: [{ name: site.name }],
  openGraph: {
    type: "website",
    title: `${site.name} | ${site.role}`,
    description: site.description,
    url: "/",
    siteName: site.brand,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: "summary_large_image", title: `${site.name} | ${site.role}`, description: site.description, images: ["/og.jpg"] },
  icons: { icon: "/icon.svg" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#050505", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    url: site.url,
    worksFor: { "@type": "Organization", name: "Enigmatix" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "The Islamia University of Bahawalpur" },
    address: { "@type": "PostalAddress", addressLocality: "Bahawalpur", addressCountry: "PK" },
    sameAs: site.socials.map((s) => s.url).filter(Boolean),
  };
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <head>
        {/* Progressive enhancement: entrance animations may hide content only when JS runs.
            If the app has not started within 6s, the class is removed and everything shows. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(d){d.classList.add('js-motion');setTimeout(function(){if(!d.classList.contains('motion-ready'))d.classList.remove('js-motion')},6000)})(document.documentElement)",
          }}
        />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-black">
          Skip to content
        </a>
        <SiteBackground />
        <ScrollEffects />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
