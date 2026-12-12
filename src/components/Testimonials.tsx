"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, MessageSquareQuote, Quote } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { testimonials } from "@/data/site";
import { prefillSubject } from "@/lib/prefill";

/** Hidden entirely until real testimonials are added to `testimonials` in src/data/site.ts. */
export default function Testimonials() {
  if (testimonials.length === 0) return null;
  return <TestimonialsSection />;
}

function TestimonialsSection() {
  const [i, setI] = useState(0);
  const n = testimonials.length;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  const t = testimonials[i];

  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className="band glow-left">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.6fr] lg:items-center lg:gap-14">
        <SectionHeading id="testimonials-title" eyebrow="Testimonial" title="What People Say About" highlight="My Work." />

        <Reveal>
          {n === 0 ? (
            <div className="card flex flex-col items-start gap-6 p-7 sm:flex-row sm:p-9">
              <Quote className="h-14 w-14 shrink-0 rotate-180 fill-brand text-brand" aria-hidden />
              <div className="flex-1">
                <p className="text-xl font-semibold text-white">Testimonials are on their way.</p>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                  Feedback from clients and colleagues will appear here. Only real reviews are shown on this site.
                </p>
                <a
                  href="#contact"
                  onClick={() => prefillSubject("Testimonial for Umer")}
                  className="btn btn-ghost mt-6 !whitespace-normal text-left"
                >
                  <MessageSquareQuote className="h-4 w-4 shrink-0" aria-hidden /> Worked with me? Share feedback
                </a>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="card relative min-h-[11rem] flex-1 overflow-hidden p-7 sm:p-9">
                <AnimatePresence mode="wait">
                  <motion.figure
                    key={i}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.4 }}
                    className="flex flex-col gap-6 sm:flex-row sm:items-center"
                  >
                    <Quote className="h-12 w-12 shrink-0 rotate-180 fill-brand text-brand" aria-hidden />
                    <blockquote className="flex-1 text-[1.02rem] leading-relaxed text-white/90">“{t.quote}”</blockquote>
                    <figcaption className="flex items-center gap-3">
                      {t.avatar && (
                        <Image src={t.avatar} alt="" width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
                      )}
                      <span>
                        <span className="block font-semibold text-white">{t.name}</span>
                        <span className="block text-sm text-muted">{t.title}</span>
                      </span>
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>
              {n > 1 && (
                <div className="flex flex-col gap-3">
                  <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-white hover:border-brand">
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="grid h-11 w-11 place-items-center rounded-full bg-brand text-black">
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>
          )}
          {n > 1 && (
            <div className="mt-5 flex justify-center gap-2">
              {testimonials.map((_, k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setI(k)}
                  aria-label={`Show testimonial ${k + 1}`}
                  aria-current={k === i}
                  className={`h-2.5 rounded-full transition-all ${k === i ? "w-6 bg-brand" : "w-2.5 bg-white/30"}`}
                />
              ))}
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}
