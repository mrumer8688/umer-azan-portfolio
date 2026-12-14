import { MapPin } from "lucide-react";
import ScrollTimeline from "./ScrollTimeline";
import Depth from "./Depth";
import SectionLabel from "./editorial/SectionLabel";
import { education, experience } from "@/data/site";

/** Timeline line and dot. The data-* hooks drive the scroll-drawn animation in ScrollTimeline. */
function Line() {
  return (
    <>
      <span aria-hidden className="jr-line" />
      <span aria-hidden data-tl-fill className="jr-line jr-fill" />
    </>
  );
}

/** Experience and Education: two editorial blocks sharing one band, headings on alternate sides. */
export default function Journey() {
  return (
    <div className="band alt jr-ed">
      <ScrollTimeline className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel label="Experience & Education" tag="My journey" />

        <section id="experience" aria-labelledby="experience-title" className="jr-block scroll-mt-24">
          <Depth preset="flip" items=".jr-head > span" className="jr-head-wrap" step={90}>
            <p className="eyebrow">Experience</p>
            <h2 id="experience-title" className="jr-head">
              <span>Professional</span>
              <span className="text-orange">Journey.</span>
            </h2>
          </Depth>
          <div data-tl-card className="jr-panel">
            <div data-tl className="jr-tl">
              <Line />
              <ol>
                {experience.map((e) => (
                  <li key={e.role + e.company} className="jr-item">
                    <span aria-hidden data-tl-dot className="jr-dot" />
                    <div data-tl-body>
                      <p className="jr-period">{e.period}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <h3 className="jr-role">{e.role}</h3>
                        {e.current && <span className="jr-badge">Current</span>}
                      </div>
                      <p className="jr-org">{e.company}</p>
                      <p className="jr-place">
                        <MapPin className="h-4 w-4 text-orange" aria-hidden /> {e.location}
                      </p>
                      <p className="jr-text">{e.summary}</p>
                      {e.responsibilities.length > 0 && (
                        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted marker:text-orange">
                          {e.responsibilities.map((r) => (
                            <li key={r}>{r}</li>
                          ))}
                        </ul>
                      )}
                      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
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

        <section id="education" aria-labelledby="education-title" className="jr-block is-flip scroll-mt-24">
          <Depth preset="flip" items=".jr-head > span" className="jr-head-wrap" step={90}>
            <p className="eyebrow">Education</p>
            <h2 id="education-title" className="jr-head">
              <span>Academic</span>
              <span className="text-orange">Background.</span>
            </h2>
          </Depth>
          <div data-tl-card className="jr-panel">
            <div data-tl className="jr-tl">
              <Line />
              <ol>
                {education.map((ed) => (
                  <li key={ed.degree} className="jr-item">
                    <span aria-hidden data-tl-dot className="jr-dot" />
                    <div data-tl-body>
                      <p className="jr-period">{ed.period}</p>
                      <h3 className="jr-role mt-4">{ed.degree}</h3>
                      <p className="jr-org">{ed.institution}</p>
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
