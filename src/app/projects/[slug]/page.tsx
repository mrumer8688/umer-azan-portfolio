import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProjectLinks from "@/components/ProjectLinks";
import ProjectThumb from "@/components/ProjectThumb";
import Reveal from "@/components/Reveal";
import { getProject, projects, site } from "@/data/site";

export const dynamicParams = false;
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const title = `${p.name} – Case Study`;
  const image = p.image ?? "/og.jpg";
  return {
    title,
    description: p.summary,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { type: "article", title, description: p.summary, url: `/projects/${p.slug}`, siteName: site.brand, images: [{ url: image, alt: p.name }] },
    twitter: { card: "summary_large_image", title, description: p.summary, images: [image] },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const idx = projects.findIndex((p) => p.slug === slug);
  const next = projects[(idx + 1) % projects.length];
  const hasLinks = Boolean(project.liveUrl || project.repoUrl);
  const pending = [
    !project.image && "screenshots",
    project.features.length === 0 && !project.plannedScope?.length && "key features",
    !project.role && "my role on the project",
  ].filter(Boolean) as string[];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.summary,
    url: `${site.url}/projects/${project.slug}`,
    ...(project.tags.length ? { keywords: project.tags.join(", ") } : {}),
    author: { "@type": "Person", name: site.name, url: site.url },
    ...(project.liveUrl ? { sameAs: [project.liveUrl] } : {}),
  };

  return (
    <>
      <Navbar onHome={false} />
      <main id="main" className="relative isolate pt-[72px]">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[40rem] bg-[radial-gradient(50%_60%_at_80%_0%,rgba(255,90,0,0.1),transparent_70%)]" />
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-brand">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back to projects
          </Link>

          <Reveal className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow">Case study · {String(idx + 1).padStart(2, "0")}</p>
              <h1 className="mt-4 text-[clamp(2.6rem,7vw,4.6rem)] font-medium leading-[1] tracking-[-0.01em]">
                <span className="text-grad">{project.name}</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">{project.summary}</p>
            </div>
            <div className="lg:justify-self-end">
              <ProjectLinks project={project} size="md" />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="card group mt-10 overflow-hidden">
            <ProjectThumb project={project} priority large />
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Reveal className="card p-6 md:col-span-2">
              <h2 className="text-[1.75rem] font-medium leading-tight text-white">Overview</h2>
              <p className="mt-3 leading-relaxed text-muted">{project.overview ?? project.summary}</p>
              {project.goal && (
                <p className="mt-3 leading-relaxed text-muted">
                  <span className="font-semibold text-white">Goal:</span> {project.goal}
                </p>
              )}
              {project.plannedScope && project.plannedScope.length > 0 && project.features.length === 0 && (
                <>
                  <h2 className="mt-8 text-[1.75rem] font-medium leading-tight text-white">Key Features</h2>
                  <p className="mt-2 text-sm text-white/60">As a concept, {project.name} is designed around these areas:</p>
                  <ul className="mt-3 flex flex-wrap gap-2" aria-label="Key features (concept scope)">
                    {project.plannedScope.map((s) => (
                      <li key={s} className="chip !text-[0.8rem]">
                        {s}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {project.features.length > 0 && (
                <>
                  <h2 className="mt-8 text-[1.75rem] font-medium leading-tight text-white">Key Features</h2>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 leading-relaxed text-muted marker:text-brand">
                    {project.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                  {project.notes && <p className="mt-3 text-sm leading-relaxed text-white/60">{project.notes}</p>}
                </>
              )}
              {project.role && (
                <>
                  <h2 className="mt-8 text-[1.75rem] font-medium leading-tight text-white">My Role</h2>
                  <p className="mt-3 leading-relaxed text-muted">{project.role}</p>
                </>
              )}
              {project.projectType && (
                <>
                  <h2 className="mt-8 text-[1.75rem] font-medium leading-tight text-white">Project Type</h2>
                  <p className="mt-3 leading-relaxed text-muted">{project.projectType}</p>
                </>
              )}
              {pending.length > 0 && (
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-dashed border-brand/40 bg-brand/[0.06] p-4 text-sm text-white/80">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden />
                  <p>The full case study, with {pending.join(", ").replace(/, ([^,]*)$/, " and $1")}, is being prepared and will be added here soon.</p>
                </div>
              )}
            </Reveal>
            <Reveal delay={0.08} className="card p-6">
              <h2 className="text-[1.75rem] font-medium leading-tight text-white">Technology Stack</h2>
              {project.verified ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.tags.map((t) => (
                    <li key={t} className="chip !text-[0.8rem]">
                      {t}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm leading-relaxed text-white/60">
                  Pending technical verification. Only confirmed technologies will be listed here.
                </p>
              )}
              {hasLinks && (
                <>
                  <h2 className="mt-8 text-[1.75rem] font-medium leading-tight text-white">Links</h2>
                  <div className="mt-4">
                    <ProjectLinks project={project} />
                  </div>
                </>
              )}
            </Reveal>
          </div>

          <Link
            href={`/projects/${next.slug}`}
            className="card card-hover group mt-10 flex items-center justify-between gap-4 p-6 sm:p-8"
          >
            <span>
              <span className="block text-sm text-white/60">Next project</span>
              <span className="mt-1 block text-2xl font-bold text-white group-hover:text-brand">{next.name}</span>
            </span>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-black transition group-hover:translate-x-1">
              <ArrowRight className="h-5 w-5" aria-hidden />
            </span>
          </Link>
        </div>
      </main>
      <Footer onHome={false} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
