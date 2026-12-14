"use client";

import { ArrowUp } from "lucide-react";

/** Smooth scroll to the top (through Lenis when it runs); instant with reduced motion. */
export default function BackToTop() {
  const onClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis && !reduce) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    // Move focus to the top of the page for keyboard and screen reader users.
    const top = document.getElementById("main") ?? document.body;
    top.setAttribute("tabindex", "-1");
    top.focus({ preventScroll: true });
  };
  return (
    <a href="#main" onClick={onClick} className="fx-top">
      Back to Top <ArrowUp className="h-5 w-5" aria-hidden />
    </a>
  );
}
