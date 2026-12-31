import localFont from "next/font/local";
import "./globals.css";
import SiteBackground from "@/components/SiteBackground";
import WebGLStage from "@/components/WebGLStage";
import ScrollEffects from "@/components/ScrollEffects";
import { site } from "@/data/site";

// Type system (self-hosted, latin subset, served by next/font so fonts are preloaded and get
// metric-matched fallbacks: no layout shift when they arrive).
// Anton: condensed display face for headings and titles. Manrope: body, navigation, labels and buttons.
const anton = localFont({
  src: [{ path: "./fonts/anton-latin-400-normal.woff2", weight: "400", style: "normal" }],
  display: "swap",
  variable: "--font-anton",
  fallback: ["Impact", "Haettenschweiler", "Arial Narrow", "sans-serif"],
  adjustFontFallback: "Arial",
});
const manrope = localFont({
  src: [{ path: "./fonts/manrope-latin-wght-normal.woff2", weight: "200 800", style: "normal" }],
  display: "swap",
  variable: "--font-manrope",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
// Inter Tight Bold, only the letters of the closing "portfolio" word (2 KB), loaded when that word needs it.
const wordmark = localFont({
  src: [{ path: "./fonts/inter-tight-700-portfolio.woff2", weight: "700", style: "normal" }],
  display: "swap",
  preload: false,
  variable: "--font-wordmark",
  adjustFontFallback: false,
});

export const metadata = {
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

export const viewport = { themeColor: "#0B0807", colorScheme: "dark" };

export default function RootLayout({ children }) {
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
    <html lang="en" className={`${manrope.variable} ${anton.variable} ${wordmark.variable}`} suppressHydrationWarning>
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
        <WebGLStage />
        <ScrollEffects />
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
