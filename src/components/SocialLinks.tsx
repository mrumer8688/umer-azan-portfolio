import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { site, type Social } from "@/data/site";

const icons: Record<Social["id"], React.ComponentType<{ className?: string }>> = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
};

/** Only configured profiles are rendered; with none configured it renders nothing. */
export default function SocialLinks({ size = "md", className = "" }: { size?: "md" | "lg"; className?: string }) {
  const links = site.socials.filter((s): s is Social & { url: string } => Boolean(s.url));
  if (links.length === 0) return null;
  const box = size === "lg" ? "h-11 w-11 text-[1.15rem]" : "h-10 w-10 text-[1.05rem]";
  return (
    <ul className={`flex items-center gap-3 ${className}`}>
      {links.map((s) => {
        const Icon = icons[s.id];
        const cls = `grid ${box} place-items-center rounded-full border border-white/15 bg-white/[0.03]`;
        return (
          <li key={s.id}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className={`${cls} text-white transition hover:-translate-y-0.5 hover:border-brand hover:bg-brand hover:text-black`}
            >
              <Icon />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
