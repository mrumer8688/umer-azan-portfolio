"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Logo from "./Logo";
import ResumeButton from "./ResumeButton";
import { getNavLinks, site } from "@/data/site";

const navLinks = getNavLinks();

export default function Navbar({ onHome = true }) {
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const href = (id) => (onHome ? `#${id}` : `/#${id}`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scroll spy: the active link is the last section whose top has passed 40% of the viewport.
  // Side-by-side sections (Experience / Education) resolve by reading position, and the
  // bottom of the page always selects the last section.
  const picked = useRef(null);
  useEffect(() => {
    if (!onHome) return;
    const onHash = () => (picked.current = location.hash.slice(1) || null);
    const onClick = (e) => {
      const a = e.target.closest?.("a[href^='#']");
      if (!a) return;
      picked.current = a.getAttribute("href").slice(1);
      setTimeout(onScroll, 50);
    };
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    // Section positions are measured on load, resize and every ScrollTrigger refresh (pinning changes them),
    // so scrolling itself only compares numbers instead of reading layout each frame.
    let boxes = [];
    const measure = () => {
      boxes = navLinks.flatMap((l) => {
        const el = document.getElementById(l.id);
        if (!el) return [];
        const r = el.getBoundingClientRect();
        return [{ id: l.id, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY }];
      });
    };
    measure();
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.4;
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let current = navLinks[0].id;
      let currentTop = -Infinity;
      for (const b of boxes) {
        const l = b;
        const r = { top: b.top - window.scrollY, bottom: b.bottom - window.scrollY };
        if (r.top > line || r.bottom <= 0) continue;
        // Sections side by side share a top: keep the first, unless the visitor picked the other one.
        const sameRow = Math.abs(r.top - currentTop) < 2;
        if (!sameRow || l.id === picked.current) {
          current = l.id;
          currentTop = r.top;
        }
      }
      if (atBottom) current = navLinks[navLinks.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const remeasure = () => {
      measure();
      onScroll();
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", remeasure);
    window.addEventListener("load", remeasure);
    ScrollTrigger.addEventListener("refresh", remeasure);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      ScrollTrigger.removeEventListener("refresh", remeasure);
    };
  }, [onHome]);

  // Desktop underline: one indicator that slides to the active link (CSS transition).
  const listRef = useRef(null);
  const [bar, setBar] = useState(null);
  useLayoutEffect(() => {
    const measure = () => {
      const a = listRef.current?.querySelector('a[aria-current="true"]');
      const pad = parseFloat(a ? getComputedStyle(a).paddingLeft : "0");
      setBar(a ? { x: a.offsetLeft + pad, w: a.offsetWidth - pad * 2 } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, onHome]);

  // Mobile menu stays mounted briefly after closing so it can animate out.
  const [menuShown, setMenuShown] = useState(false);
  useEffect(() => {
    if (open) {
      setMenuShown(true);
      return;
    }
    const t = window.setTimeout(() => setMenuShown(false), 250);
    return () => window.clearTimeout(t);
  }, [open]);

  // Mobile menu: lock page scroll, trap focus inside, close on Escape, return focus to the toggle.
  const toggleRef = useRef(null);
  const menuRef = useRef(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      wasOpen.current = true;
      requestAnimationFrame(() => menuRef.current?.querySelector("a,button")?.focus());
    } else if (wasOpen.current) {
      wasOpen.current = false;
      toggleRef.current?.focus();
    }
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = [toggleRef.current, ...Array.from(menuRef.current?.querySelectorAll("a,button") ?? [])].filter(
        (el) => !!el
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open ? "border-b border-white/[0.06] bg-black/75 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-[80px] max-w-7xl items-center justify-between gap-6 px-5 xl:gap-10 sm:px-8">
        <Logo />
        <ul ref={listRef} className="relative ml-auto hidden items-center gap-0.5 lg:flex xl:gap-1.5">
          {navLinks.map((l) => {
            const isActive = onHome && active === l.id;
            return (
              <li key={l.id}>
                <a
                  href={href(l.id)}
                  aria-current={isActive ? "true" : undefined}
                  className={`relative block px-2.5 py-2 text-[0.9rem] font-medium transition-colors xl:px-3.5 ${
                    isActive ? "text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {l.label}
                </a>
              </li>
            );
          })}
          <li aria-hidden role="presentation" className="pointer-events-none absolute -bottom-0.5 left-0">
            <span
              className="nav-indicator block h-[2px] rounded-full bg-brand"
              style={{ width: bar?.w ?? 0, transform: `translateX(${bar?.x ?? 0}px)`, opacity: bar ? 1 : 0 }}
            />
          </li>
        </ul>
        <div className="flex items-center gap-3">
          <ResumeButton className="hidden !min-h-[40px] !px-4 !text-[0.85rem] sm:inline-flex" />
          <a href={href("contact")} className="btn btn-primary nav-talk hidden sm:inline-flex">
            Let&apos;s Talk <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {(open || menuShown) && (
          <div
            ref={menuRef}
            id="mobile-menu"
            onClick={(e) => {
              // Tapping the empty area below the links closes the menu.
              if (e.target === e.currentTarget) setOpen(false);
            }}
            className={`h-[100dvh] overflow-y-auto overscroll-contain lg:hidden ${open ? "menu-in" : "menu-out"}`}
          >
            <ul className="mx-auto flex max-w-xl flex-col gap-1 px-5 pb-10 pt-4">
              {navLinks.map((l, i) => (
                <li key={l.id} className="menu-item-in" style={{ "--enter-delay": `${0.05 * i}s` }}>
                  <a
                    href={href(l.id)}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between border-b border-white/[0.06] py-3.5 text-xl font-semibold sm:text-2xl ${
                      onHome && active === l.id ? "text-brand" : "text-white"
                    }`}
                  >
                    {l.label}
                    <span aria-hidden className="text-sm font-medium text-white/50">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </a>
                </li>
              ))}
              <li className="pt-6 sm:hidden">
                <a href={href("contact")} onClick={() => setOpen(false)} className="btn btn-primary w-full">
                  Let&apos;s Talk <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </li>
              {site.resumeUrl && (
                <li className="pt-6" onClick={() => setOpen(false)}>
                  <ResumeButton variant="primary" className="w-full" />
                </li>
              )}
            </ul>
          </div>
      )}
    </header>
  );
}
