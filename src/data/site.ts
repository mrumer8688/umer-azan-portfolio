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
  brand: "Umer.dev",
  name: "Umer Azan",
  firstName: "Umer",
  role: "Front-End Developer",
  location: "Bahawalpur, Pakistan",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://umer.dev",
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

export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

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
};

// Summaries and tags come from the reference design and are awaiting confirmation.
// features / role stay empty until the real details are provided.
export const projects: Project[] = [
  {
    slug: "fintrack",
    name: "FinTrack",
    summary:
      "A personal expense tracking application that helps users manage and organize their expenses.",
    // Confirmed by Umer: purpose, role and project type. Tags still awaiting confirmation.
    tags: ["React.js", "Node.js", "MongoDB"],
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
      "A modern web platform for car enthusiasts with listings, details, and a smooth browsing experience.",
    tags: ["Next.js", "Tailwind CSS", "Node.js"],
    image: null,
    liveUrl: null,
    repoUrl: null,
    accent: "silver",
    features: [],
    role: null,
    projectType: null,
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
    tags: ["React.js", "Express.js", "MongoDB"],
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
