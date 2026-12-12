import { Briefcase, Calendar, GraduationCap, MapPin } from "lucide-react";
import ScrollTimeline from "./ScrollTimeline";
import { education, experience } from "@/data/site";

function Head({
  icon: Icon,
  label,
  title,
  id,
}: {
  icon: typeof Briefcase;
  label: string;
  title: string;
  id: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-b from-[#ff8a2a] to-[#e65400] text-black shadow-[0_8px_20px_-12px_rgba(255,106,0,0.5)]">
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <div>
        <p className="eyebrow">{label}</p>
        <h2
          id={id}
          className="mt-1 text-[1.75rem] font-medium text-white sm:text-[1.7rem]"
        >
          {title}
        </h2>
      </div>
    </div>
  );
}

/** Experience (07) and Education (08): two independent cards sharing one band, like the reference. */
export default function Journey() {
  return (
    <div className="band alt">
      <ScrollTimeline className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-2 lg:items-start">
        <section
          id="experience"
          aria-labelledby="experience-title"
          className="scroll-mt-24"
        >
          <div data-tl-card className="card p-6 sm:p-8">
            <Head
              icon={Briefcase}
              label="Experience"
              title="Professional Journey"
              id="experience-title"
            />
            <div data-tl className="relative mt-8 pl-7">
              <span
                aria-hidden
                className="absolute bottom-1 left-0 top-1.5 w-px bg-white/12"
              />
              <span
                aria-hidden
                data-tl-fill
                className="absolute bottom-1 left-0 top-1.5 w-px origin-top bg-gradient-to-b from-brand to-brand/60"
              />
              <ol className="space-y-8">
                {experience.map((e) => (
                  <li key={e.role + e.company} className="relative">
                    <span
                      aria-hidden
                      data-tl-dot
                      className="absolute -left-[35px] top-1.5 h-3.5 w-3.5 rounded-full bg-brand shadow-[0_0_0_5px_rgba(255,106,0,0.18)]"
                    />
                    <div data-tl-body>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-lg font-semibold text-white">
                          {e.role}
                        </h3>
                        {e.current && (
                          <span className="rounded-full bg-brand px-3 py-1 text-[13px] font-semibold text-black">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-medium text-brand-2">
                        {e.company}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/70">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar
                            className="h-4 w-4 text-brand"
                            aria-hidden
                          />{" "}
                          {e.period}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-brand" aria-hidden />{" "}
                          {e.location}
                        </span>
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-muted">
                        {e.summary}
                      </p>
                      {e.responsibilities.length > 0 && (
                        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted marker:text-brand">
                          {e.responsibilities.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      )}
                      <ul
                        className="mt-4 flex flex-wrap gap-2"
                        aria-label="Technologies"
                      >
                        {e.stack.map((t) => (
                          <li key={t} className="chip">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section
          id="education"
          aria-labelledby="education-title"
          className="scroll-mt-24"
        >
          <div data-tl-card className="card p-6 sm:p-8">
            <Head
              icon={GraduationCap}
              label="Education"
              title="Academic Background"
              id="education-title"
            />
            <div data-tl className="relative mt-8 pl-7">
              <span
                aria-hidden
                className="absolute bottom-1 left-0 top-1.5 w-px bg-white/12"
              />
              <span
                aria-hidden
                data-tl-fill
                className="absolute bottom-1 left-0 top-1.5 w-px origin-top bg-gradient-to-b from-brand to-brand/60"
              />
              <ol className="space-y-8">
                {education.map((ed) => (
                  <li key={ed.degree} className="relative">
                    <span
                      aria-hidden
                      data-tl-dot
                      className="absolute -left-[35px] top-1.5 h-3.5 w-3.5 rounded-full bg-brand shadow-[0_0_0_5px_rgba(255,106,0,0.18)]"
                    />
                    <div data-tl-body>
                      <h3 className="text-lg font-semibold text-white">
                        {ed.degree}
                      </h3>
                      <p className="mt-0.5 font-medium text-brand-2">
                        {ed.institution}
                      </p>
                      <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-white/70">
                        <Calendar className="h-4 w-4 text-brand" aria-hidden />{" "}
                        {ed.period}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      </ScrollTimeline>
    </div>
  );
}
