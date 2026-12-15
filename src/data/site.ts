/**
 * Single source of truth for all personal content.
 * Anything set to `null` (or an empty list) is simply not rendered, so no fake links or placeholder text appear.
 * Fill these in as you get the real details. No other file needs editing.
 */

export type Social = {
  id: "github" | "linkedin";
  label: string;
  url: string | null;
};

export const site = {
  brand: "Umer Azan",
  name: "Umer Azan",
  firstName: "Umer",
  role: "Front-End Developer",
  location: "Bahawalpur, Pakistan",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://umer.dev",
  /**
   * Formspree form id (https://formspree.io/f/<id>), set up by Umer and delivering to his Gmail.
   * The contact form posts straight to Formspree from the browser, so it works on any host,
   * static export included. Public by design (it is visible in any Formspree form's HTML).
   */
  formspreeId: "xrpkkavq" as string | null,
  description:
    "Umer Azan is a Front-End Developer at Enigmatix in Bahawalpur, Pakistan, building modern, responsive, user-friendly web applications with React.js, Next.js and the MERN stack.",
  intro:
    "I build modern, responsive and user-friendly web applications with React.js and Next.js, and full-stack MERN features with Node.js, Express.js and MongoDB. Currently at Enigmatix, Bahawalpur.",

  /** Professional email shown in the contact section. e.g. "hello@umer.dev" */
  email: null as string | null,

  /** Path to the CV in /public, e.g. "/Umer-Azan-Resume.pdf". null = "coming soon" state. */
  resumeUrl: null as string | null,

  socials: [
    { id: "github", label: "GitHub", url: null },
    { id: "linkedin", label: "LinkedIn", url: null },
  ] as Social[],

  /** Start of professional experience, used to compute the Experience stat. */
  experienceStart: "2025-12-01",
};

export type NavLink = { id: string; label: string };

/** Main navigation. Resume and Testimonials appear only once they have real content. */
export const navLinks: NavLink[] = [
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

export type Project = {
  slug: string;
  name: string;
  summary: string;
  tags: string[];
  /** Screenshot in /public, e.g. "/images/projects/fintrack.webp" */
  image: string | null;
  liveUrl: string | null;
  repoUrl: string | null;
  accent: "violet" | "silver" | "blue";
  /** Key features, written from real project details only. Empty = the Features section is hidden. */
  features: string[];
  /** What Umer did on the project (e.g. solo build, front end only). null = the My Role section is hidden. */
  role: string | null;
  /** e.g. "Solo project (independently developed)". null = the Project Type section is hidden. */
  projectType: string | null;
  /** Longer case-study overview. Falls back to `summary`. */
  overview?: string;
  /** Intended scope of a concept project (not claimed as implemented). Empty/absent = hidden. */
  plannedScope?: string[];
  /** Project goal, shown in the Overview. */
  goal?: string;
  /** true once the source code has been checked. false = tech stack shown as "pending verification". */
  verified: boolean;
  /** Honest scope note shown under Key Features (e.g. what is front-end only). */
  notes?: string;
  /** Real screenshots of the running app, used in the home page showcase. Empty/absent = a typographic cover. */
  shots?: string[];
};

// Only details confirmed by Umer or verified from source code. Empty fields are hidden.
export const projects: Project[] = [
  {
    slug: "fintrack",
    name: "FinTrack",
    summary:
      "A personal expense tracking application that helps users manage and organize their expenses.",
    // Confirmed by Umer: purpose, role and project type. Source not published yet: tech stack pending verification.
    tags: [],
    verified: false,
    image: null,
    liveUrl: null,
    repoUrl: null,
    accent: "violet",
    features: [],
    role: "Full-Stack Developer",
    projectType: "Solo project (independently developed)",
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
      "An all-in-one SEO management platform concept that brings multiple SEO tools and workflows into one centralized application.",
    overview:
      "Rankify is an all-in-one SEO management platform concept designed to bring multiple search engine optimization tools and workflows into one centralized application. It aims to help users manage website SEO, perform SEO audits, research keywords, analyze backlinks, optimize website content and monitor search engine visibility through a unified dashboard.",
    goal: "To simplify SEO management by bringing different SEO activities together in one platform.",
    // Confirmed by Umer (Dec 12): overview, goal, role, project type, SaaS concept.
    // plannedScope = the concept's intended capabilities, NOT verified as implemented. Tags still awaiting confirmation.
    plannedScope: [
      "Website SEO management",
      "SEO audits",
      "Keyword research",
      "Backlink analysis",
      "Content optimization",
      "Search visibility monitoring",
      "Unified dashboard",
    ],
    // Source not published yet: tech stack pending verification.
    tags: [],
    verified: false,
    image: null,
    liveUrl: null,
    repoUrl: null,
    accent: "blue",
    features: [],
    role: "Full-Stack Developer",
    projectType: "Solo project (independently developed) · SaaS concept",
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
    responsibilities: [] as string[],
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
export const testimonials: {
  quote: string;
  name: string;
  title: string;
  avatar?: string;
}[] = [];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

/** Navigation shown to visitors: optional sections join only when they render. */
export function getNavLinks(): NavLink[] {
  const links = [...navLinks];
  const at = (id: string) => links.findIndex((l) => l.id === id);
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
  upwork: null as string | null,
};
