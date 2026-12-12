/**
 * Single source of truth for all personal content.
 * Anything set to `null` renders as a tasteful "coming soon" state instead of a fake link.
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
    "Umer Azan is a Front-End Developer building modern, responsive, user-friendly web applications with React.js, Next.js and the MERN stack.",
  intro:
    "I build modern, responsive, and user-friendly web applications that turn ideas into real digital experiences.",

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
  "Frontend Development",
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
};

// Names, summaries and tags follow the reference design. Confirm or edit them.
export const projects: Project[] = [
  {
    slug: "fintrack",
    name: "FinTrack",
    summary:
      "A personal finance tracker to manage income, expenses, and budgets with insightful reports.",
    tags: ["React", "Node.js", "MongoDB"],
    image: null,
    liveUrl: null,
    repoUrl: null,
    accent: "violet",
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
  },
  {
    slug: "rankify",
    name: "Rankify",
    summary:
      "An SEO platform to analyze websites, track rankings, and get data-driven optimization insights.",
    tags: ["React", "Express", "MongoDB"],
    image: null,
    liveUrl: null,
    repoUrl: null,
    accent: "blue",
  },
];

export const experience = [
  {
    role: "Front-End Developer",
    company: "Enigmatix",
    period: "Dec 2025 – Present",
    location: "Bahawalpur, Pakistan",
    current: true,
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

/** Add real testimonials only. Empty = elegant "coming soon" state. */
export const testimonials: {
  quote: string;
  name: string;
  title: string;
  avatar?: string;
}[] = [];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
