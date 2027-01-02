/**
 * Single source of truth for all personal content.
 * Anything set to `null` (or an empty list) is simply not rendered, so no fake links or placeholder text appear.
 * Fill these in as you get the real details. No other file needs editing.
 */

export const site = {
  brand: "Umer Azan",
  name: "Umer Azan",
  firstName: "Umer",
  role: "Front-End Developer",
  location: "Bahawalpur, Pakistan",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://umer-azan-portfolio.vercel.app",
  /**
   * Formspree form id (https://formspree.io/f/<id>), set up by Umer and delivering to his Gmail.
   * The contact form posts straight to Formspree from the browser, so it works on any host,
   * static export included. Public by design (it is visible in any Formspree form's HTML).
   */
  formspreeId: "xrpkkavq",
  description:
    "Umer Azan is a Front-End Developer at Enigmatix in Bahawalpur, Pakistan, building modern, responsive, user-friendly web applications with React.js, Next.js and the MERN stack.",
  intro:
    "I build modern, responsive and user-friendly web applications with React.js and Next.js, and full-stack MERN features with Node.js, Express.js and MongoDB. Currently at Enigmatix, Bahawalpur.",

  /** Professional email shown in the contact section. e.g. "hello@umer.dev" */
  email: null,

  /** Path to the CV in /public, e.g. "/Umer-Azan-Resume.pdf". null = "coming soon" state. */
  resumeUrl: null,

  socials: [
    { id: "github", label: "GitHub", url: null },
    { id: "linkedin", label: "LinkedIn", url: null },
  ],

  /** Start of professional experience, used to compute the Experience stat. */
  experienceStart: "2025-12-01",
};

/** Main navigation. Resume and Testimonials appear only once they have real content. */
export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export const focusAreas = [
  "Front-End Development",
  "Full-Stack Web Applications",
  "MERN Stack Development",
  "AI-Assisted Development",
  "Agentic AI Development",
  "Prompt Engineering",
];

// Only details confirmed by Umer or verified from source code. Empty fields are hidden.
export const projects = [
  {
    slug: "shipflow",
    name: "ShipFlow",
    summary:
      "A global logistics platform covering Sea, Air and Road freight and Warehousing — a 22-page website with Customer Portal and Admin Dashboard UI in a premium Burgundy + Gold identity.",
    overview:
      "ShipFlow is a global logistics website and platform UI designed to make freight services, shipment tracking and quote requests clear and fast for customers. It combines a full-photo Sea/Air/Road/Warehousing hero slideshow, tall display typography and a balanced 50% dark / 50% light Burgundy + Gold theme with realistic, non-repeated imagery across every page. The build was directed section by section against reference layouts, with sitewide alignment, dead-click and responsive checks on mobile, tablet and desktop.",
    goal: "To give a logistics business one premium, trustworthy platform where customers can explore services, track shipments, request quotes and manage everything from a single portal.",
    tags: ["HTML", "CSS", "JavaScript", "Responsive Design", "UI Design", "Vercel", "GitHub Pages"],
    verified: true,
    image: "https://mrumer8688.github.io/shipflow/assets/hero-slide-sea-v2.jpg",
    liveUrl: "https://shipflow-phi-two.vercel.app",
    repoUrl: "https://github.com/mrumer8688/shipflow",
    caseStudyUrl: "/shipflow-case-study.html",
    accent: "burgundy",
    features: [
      "22 connected pages — Sea, Air, Road and Warehousing services, five Solutions pages, Pricing, Blog, FCL vs LCL, About, Contact, Careers and FAQ",
      "Full-photo hero slideshow for Sea, Air, Road and Warehousing with heading text that changes in sync with each image",
      "Tracking experience and a guided six-step Get a Quote journey",
      "Customer Portal UI — dashboard with graphs and analytics, shipments, quotes, invoices, documents, support chat, calendar, rate calculator, book pickup, rewards, insurance and carbon footprint",
      "Admin Dashboard UI — live operations, shipments, quote requests, customers, messages, pickup bookings, claims and team management",
      "Dark/light mode and Urdu/English language switch in the portal and admin",
      "Scroll animations that replay on re-entry, with cards revealing one by one after each heading",
      "Fully responsive on mobile, tablet and desktop, with realistic imagery and no repeated images anywhere on the site",
    ],
    notes:
      "Tracking, quote, contact forms and the Portal/Admin data are clearly labelled demo UI until backend integration. The next phase connects Supabase for real logins, database and APIs, followed by final testing and deployment. Reference stats, testimonial and contact details on the site are placeholders, not confirmed business facts.",
    role: "Front-End Developer / Project Lead — design direction, UX structure, front-end build direction and quality assurance",
    projectType: "Solo project (independently developed)",
    shots: ["https://mrumer8688.github.io/shipflow/assets/hero-slide-sea-v2.jpg", "https://mrumer8688.github.io/shipflow/assets/hero-slide-air-v2.jpg", "https://mrumer8688.github.io/shipflow/assets/hero-slide-road-v2.jpg", "https://mrumer8688.github.io/shipflow/assets/hero-slide-warehouse-v2.jpg"],
    shotAlts: ["Air freight view", "Road freight view", "Warehousing view"],
  },
  {
    slug: "velmont",
    name: "VELMONT",
    summary:
      "Luxury fashion e-commerce — Pakistani and European collections in one store. Two Traditions. One Elegance.",
    overview:
      "VELMONT is a complete luxury fashion online store website built around two separate collections — Pakistani and European — under one premium identity. It combines a full-photo six-slide hero (Pakistani Heritage, European Classics, Vintage Tradition, Royal Sherwani, plus Emerald Lehenga and Maroon Bridal Pakistani-culture slides), tall display typography, realistic non-repeated model photography and a full shopping experience with search, filters, wishlist, quick-view, USD/PKR toggle and cart. The build was directed section by section against reference layouts, with sitewide alignment, image-cropping and responsive checks on mobile, tablet and desktop.",
    goal: "To give a luxury fashion brand one premium online store where Pakistani heritage and European elegance sit side by side, each with its own collections, while shopping stays simple and fast on any screen.",
    tags: ["HTML", "CSS", "JavaScript", "Responsive Design", "UI Design", "E-Commerce"],
    verified: true,
    image: "/images/projects/velmont-flatlay.svg",
    liveUrl: "https://velmont-phi.vercel.app",
    repoUrl: "https://github.com/mrumer8688/velmont",
    caseStudyUrl: "/velmont-case-study.html",
    accent: "blue",
    features: [
      "Two separate collections in one store — Pakistani (Wedding, Prince Coat & Waistcoat, Party Wear, Kurta, Sherwani, Shalwar Kameez and more) and European (Women, Men, Dresses, Outerwear, Accessories, Sunglasses)",
      "Full-photo hero slideshow with six slides and heading text that changes in sync with each image, including Emerald Lehenga and Maroon Bridal Pakistani-culture slides",
      "Complete shop experience — search, category filters, wishlist, quick-view, USD/PKR currency toggle, cart and a clearly demo-labelled online checkout flow",
      "Home sections for Best Sellers, Sale, New Arrivals, Why Choose Us, Customer Reviews, Journal, Style Gallery and Newsletter",
      "Story, Lookbook and Runway pages with working Pakistani/European filters and lightbox views",
      "Gift Cards, FAQ, Contact, Track Order and Size Guide, plus Urdu/English language switch with RTL and Dark/Light mode",
      "Fully responsive on mobile, tablet and desktop, with realistic model photography, faces and full outfits visible, and no repeated images",
    ],
    notes:
      "Checkout and online transaction are a clearly labelled demo — no real payment is taken and no orders are processed until a backend and payment gateway are connected. Product prices and reviews shown on the site are sample storefront content, not sales or customer results.",
    role: "Front-End Developer — design direction, UX structure, front-end build direction and quality assurance",
    projectType: "Solo project (independently developed)",
    shots: ["/images/projects/velmont-flatlay.svg", "/images/projects/velmont-european.svg", "/images/projects/velmont-emerald-lehenga.svg", "/images/projects/velmont-maroon-bridal.svg"],
  },
  {
    slug: "apex-velocity",
    name: "Apex Velocity",
    summary:
      "An interactive automotive showcase web app with a vehicle lineup, Track/Road performance modes, 3D vehicle views and an interactive world map.",
    overview:
      "Apex Velocity is a modern car showcase and test-drive experience web application. It is a front-end project that runs entirely in the browser and presents a lineup of 16 vehicles through interactive, animated sections.",
    // Verified from the source code (github.com/mrumer8688/apex-velocity-app, Dec 12 2026).
    // Role and project type confirmed by Umer.
    tags: ["React.js", "TypeScript", "Vite", "Tailwind CSS", "Three.js", "D3.js", "Motion"],
    verified: true,
    image: null,
    liveUrl: "https://apex-velocity-app.vercel.app",
    repoUrl: "https://github.com/mrumer8688/apex-velocity-app",
    accent: "silver",
    features: [
      "Vehicle showcase and selector for 16 vehicles, with detail views and specifications",
      "Track / Road mode toggle that recalculates the displayed performance figures, per vehicle or for the whole lineup",
      "Side-by-side vehicle comparison",
      "3D vehicle viewer and camera-based AR preview built with Three.js",
      "Interactive world map rendered with D3.js",
      "Community Pulse feed with filters, likes and post submission",
      "Engine sound with the Web Audio API, theme toggle and language selector",
    ],
    notes:
      "All data is built into the app. The contact, test-drive and newsletter forms show a confirmation message but do not send data, and Community Pulse posts are sample content stored in the page only.",
    role: "Front-End Developer",
    projectType: "Solo project",
    // Captured Dec 14 2026 from a build of the public repo (home page and the section below it).
    shots: ["/images/projects/apex-velocity-hero.webp", "/images/projects/apex-velocity-experience.webp"],
  },
  {
    slug: "rankify",
    name: "Rankify",
    summary:
      "An SEO workspace that crawls a website, runs 52 documented checks, scores it and shows what to fix first. No sign-in needed.",
    overview:
      "Rankify is a full-stack SEO platform. Enter a website address and it runs a real crawl, checks the pages it finds, gives the site a score from 0 to 100 with a grade, and lists the issues in order of severity with a clear fix for each one. Every visitor gets a private guest workspace, so the tools work without creating an account.",
    goal: "To simplify SEO management by bringing different SEO activities together in one platform.",
    // Checked Jan 1 2027 against the source (private repo) and the live site. Only tools that work live are listed as features.
    // Role and project type confirmed by Umer.
    tags: ["Next.js", "React.js", "JavaScript", "Tailwind CSS", "Turso (SQLite)", "GSAP"],
    verified: true,
    image: "/images/projects/rankify-home.webp",
    liveUrl: "https://rankify-main.vercel.app",
    repoUrl: null,
    caseStudyUrl: "/rankify-case-study.html",
    accent: "blue",
    features: [
      "Website audit with a real crawler that respects robots.txt and shows live progress",
      "52 documented checks across crawlability, links, titles and meta, content, images, structured data and HTTPS",
      "Site score and grade, with a separate score for each category",
      "Recommendations sorted by severity, each with a plain explanation of the fix",
      "Technical SEO view for robots.txt, sitemaps, status codes and canonicals",
      "On-page inspector that lists every crawled page with its title, headings, word count and issues",
      "Reports saved from finished audits, ready to download as PDF or CSV",
      "SEO Agent (beta) that answers questions about the saved data and can start audits",
      "Private guest workspace with websites, projects, audit history and SEO guides",
    ],
    notes:
      "Search volume, backlink data, live rankings and Core Web Vitals need outside data services that are not connected on the live site yet. Rankify says so on those pages and never shows made-up numbers. The audit in these screenshots is a real one, run on this portfolio.",
    role: "Full-Stack Developer",
    projectType: "Solo project (independently developed)",
    shots: ["/images/projects/rankify-home.webp", "/images/projects/rankify-workspace.webp", "/images/projects/rankify-audit.webp", "/images/projects/rankify-technical-seo.webp", "/images/projects/rankify-on-page-seo.webp"],
    shotAlts: ["Workspace overview", "Website audit result", "Technical SEO findings", "On-page SEO inspector"],
  },
  {
    slug: "fintrack",
    name: "FinTrack",
    summary:
      "Smart Personal Finance Platform — a full-stack MERN + TypeScript app to track income, expenses, budgets, goals and bills, with a Financial Health Score, spending heatmap and a real AI Copilot that answers from your own data.",
    overview:
      "FinTrack is a live, full-stack personal finance platform built with React and TypeScript on the front end and Node.js, Express and MongoDB on the back end. Every user gets a private account that starts at zero and fills with their own real data: transactions, accounts and wallets, budgets, savings goals, recurring bills and transactions, reports and a calendar view. Insights turn that data into a Financial Health Score, a spending heatmap and smart insights, and the AI Copilot answers questions about your money using only your own FinTrack data. The interface uses a Tangerine Orange + Charcoal identity with Playfair Display headings, balanced dark and light sections and a normal ambient background animation, fully responsive on mobile, tablet and desktop.",
    goal: "To help people not just track their money, but understand their financial behaviour — where it goes, what is at risk, and how much they can save.",
    tags: ["React", "TypeScript", "Node.js", "Express", "MongoDB", "AI Copilot"],
    verified: true,
    image: "/images/projects/fintrack-cover.svg",
    liveUrl: "https://fintrack-omega-livid.vercel.app",
    repoUrl: "https://github.com/mrumer8688/fintrack",
    accent: "tangerine",
    features: [
      "Real accounts with secure sign-up, login and password-reset email; every user's data is private and starts at zero",
      "Dashboard with total balance, income, expenses and saved, realistic flip bank cards for Bank, Cash, JazzCash and EasyPaisa",
      "Transactions with search, filters, tags, receipt photos and CSV import/export",
      "Budgets with Safe / Warning / Over status, savings goals, bills and recurring transactions that add themselves on time",
      "Reports with period selector (This Month, Last Month, Last 6 Months, This Year) and PDF download",
      "Insights — Financial Health Score, spending heatmap, smart insights and a What-If simulator",
      "Real AI Copilot that answers questions from your own income, spending, budgets, goals and bills",
      "Calendar view, notifications, custom categories, dark/light mode and installable mobile app (PWA)",
    ],
    notes:
      "Sample numbers on the landing page are clearly labelled Preview content. Inside the app there is no sample data — a new account starts at zero and every figure comes from the user's own entries. The AI Copilot answers only from that user's FinTrack data and gives general budgeting guidance, not professional financial advice.",
    role: "Front-End Developer — design direction, UX structure, front-end build direction and quality assurance",
    projectType: "Solo project (independently developed)",
    shots: ["/images/projects/fintrack-cover.svg"],
  },
];

export const experience = [
  {
    role: "Front-End Developer",
    company: "Enigmatix",
    period: "Dec 2025 – Present",
    location: "Bahawalpur, Pakistan",
    current: true,
    /** Real responsibilities only. Empty = the list is hidden. */
    responsibilities: [],
    /** Technologies named in the role summary. */
    stack: ["React.js", "MERN stack"],
    summary:
      "Building responsive web interfaces, reusable components and modern web applications using React.js and the MERN stack.",
  },
];

export const education = [
  {
    degree: "Bachelor of Science (BS) – Physics",
    institution: "The Islamia University of Bahawalpur",
    period: "Nov 2020 – Aug 2025",
  },
];

/** Add real testimonials only. Empty = the Testimonials section is hidden. */
export const testimonials = [];

export function getProject(slug) {
  return projects.find((p) => p.slug === slug);
}

/** Navigation shown to visitors: optional sections join only when they render. */
export function getNavLinks() {
  const links = [...navLinks];
  const at = (id) => links.findIndex((l) => l.id === id);
  if (testimonials.length > 0) links.splice(at("contact"), 0, { id: "testimonials", label: "Testimonials" });
  if (site.resumeUrl) links.splice(at("contact"), 0, { id: "resume", label: "Resume" });
  return links;
}

/**
 * Contact details confirmed by Umer on Dec 14 2026 (Phase 6B). Used by the footer for now; the Contact
 * section keeps using `site.email` / `site.socials` until it is updated with his approval.
 * GitHub is the account that hosts the verified Apex Velocity repository. No Upwork URL yet.
 */
export const verifiedLinks = {
  email: "mr.umer8688@gmail.com",
  linkedin: "https://www.linkedin.com/in/umerazan8688",
  github: "https://github.com/mrumer8688",
  upwork: null,
};
