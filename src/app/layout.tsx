import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "./globals.css";
import MotionProvider from "@/components/MotionProvider";
import SiteBackground from "@/components/SiteBackground";
import ScrollEffects from "@/components/ScrollEffects";
import { site } from "@/data/site";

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
    <html lang="en" suppressHydrationWarning>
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
        <MotionProvider>{children}</MotionProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
