"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Plus } from "lucide-react";
import Depth from "./Depth";
import Reveal from "./Reveal";
import SectionLabel from "./editorial/SectionLabel";

export const faqs = [
  { q: "What services do you offer?", a: "Front-end development, web application development and full-stack development with the MERN stack." },
  { q: "What technologies do you work with?", a: "React, Next.js, JavaScript, Tailwind CSS, Node.js and MongoDB, chosen to fit the project." },
  { q: "Will my website work on mobile?", a: "Yes. Every site I build is fully responsive and tested on phones, tablets and desktops." },
  { q: "How long does a project take?", a: "It depends on scope. After we discuss your requirements, I share a clear timeline before starting." },
  { q: "How do you price a project?", a: "Pricing is based on scope and features. Share your idea through the contact form and I'll send a quote." },
  { q: "Can you build a website from my design or idea?", a: "Yes. Share your design, reference websites or just your idea, and I'll turn it into a fast, responsive website." },
  { q: "Do you offer revisions?", a: "Yes, revisions are included so the final result matches what you need." },
  { q: "Do you help after launch?", a: "Yes, I can help with fixes, updates and new features after the site goes live." },
  { q: "How do we start?", a: "Send a message through the contact form or email, and I'll reply to discuss your project." },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

/**
 * FAQs: heading and a short note on the left (it stays in view on large screens), the nine
 * questions on the right as an accordion. One answer open at a time; the first starts open.
 * Each row folds in as it scrolls into view; reduced motion shows everything still.
 */
export default function Faq() {
  const [open, setOpen] = useState(0);
  const base = useId();
  // Opening or closing an answer changes the page height: once the fold has finished, let the
  // scroll scenes below (Contact) measure again so they keep their place.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 500);
    return () => window.clearTimeout(t);
  }, [open]);

  return (
    <section id="faq" aria-labelledby="faq-title" className="band faq-ed">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel label="FAQs" tag="Good to know" />

        <div className="faq-grid">
          <div className="faq-side">
            <Depth preset="flip" items=".faq-head > span" className="faq-head-wrap" step={90}>
              <h2 id="faq-title" className="faq-head">
                <span>Questions</span>
                <span className="text-orange">Answered.</span>
              </h2>
            </Depth>
            <Reveal delay={0.1}>
              <p className="faq-intro">The things clients usually ask before we start. Anything else, just ask.</p>
              <a href="#contact" className="btn btn-primary faq-cta">
                Ask a Question <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            </Reveal>
          </div>

          <Depth preset="hinge" items=".faq-item" own step={40} className="faq-list-wrap">
            <ul className="faq-list">
              {faqs.map((f, i) => {
                const isOpen = open === i;
                const id = `${base}-${i}`;
                return (
                  <li key={f.q} className={`faq-item ${isOpen ? "is-open" : ""}`}>
                    <h3>
                      <button
                        type="button"
                        className="faq-q"
                        aria-expanded={isOpen}
                        aria-controls={`${id}-a`}
                        id={`${id}-q`}
                        onClick={() => setOpen(isOpen ? null : i)}
                      >
                        <span aria-hidden className="faq-num">{String(i + 1).padStart(2, "0")}</span>
                        <span className="faq-q-text">{f.q}</span>
                        <span aria-hidden className="faq-icon">
                          <Plus className="h-4 w-4" strokeWidth={2.2} />
                        </span>
                      </button>
                    </h3>
                    <div id={`${id}-a`} role="region" aria-labelledby={`${id}-q`} className="faq-a" inert={!isOpen}>
                      <div className="faq-a-inner">
                        <p>{f.a}</p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Depth>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </section>
  );
}
