import BigType from "./BigType";
import Logo from "./Logo";
import SocialLinks from "./SocialLinks";
import { getNavLinks } from "@/data/site";

export default function Footer({ onHome = true }: { onHome?: boolean }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative isolate overflow-hidden border-t border-brand/20">
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(60%_70%_at_50%_0%,rgba(255,90,0,0.28),transparent_70%)]" />
      <div className="mx-auto max-w-[90rem] px-3 pt-10 sm:pt-14">
        <BigType />
      </div>
      <div className="border-t border-white/[0.06] bg-black/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-8 sm:px-8 lg:flex-row lg:justify-between">
          <Logo />
          <nav aria-label="Footer">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {getNavLinks().map((l) => (
                <li key={l.id}>
                  <a href={onHome ? `#${l.id}` : `/#${l.id}`} className="text-sm text-white/70 transition hover:text-brand">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <SocialLinks />
        </div>
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 pb-8 sm:px-8">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-brand/60" />
          <p className="text-center text-[13px] text-white/65">© {year} Umer.dev. All rights reserved.</p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-brand/60" />
        </div>
      </div>
    </footer>
  );
}
