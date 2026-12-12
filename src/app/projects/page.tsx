import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProjectCard from "@/components/ProjectCard";
import Reveal from "@/components/Reveal";
import { projects } from "@/data/site";

export const metadata: Metadata = {
  title: "Projects",
  description: "Featured projects by Umer Azan: FinTrack, Apex Velocity and Rankify.",
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <>
      <Navbar onHome={false} />
      <main id="main" className="relative isolate pt-[72px]">
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[36rem] bg-[radial-gradient(50%_60%_at_20%_0%,rgba(255,90,0,0.1),transparent_70%)]" />
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-brand">
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back home
          </Link>
          <Reveal className="mt-8">
            <p className="eyebrow">Featured projects</p>
            <h1 className="mt-4 text-[clamp(2.4rem,6vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-white">
              All <span className="text-grad">Projects.</span>
            </h1>
          </Reveal>
          <h2 className="sr-only">Project list</h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <Reveal key={p.slug} delay={0.08 * i} className="h-full">
                <ProjectCard project={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </main>
      <Footer onHome={false} />
    </>
  );
}
