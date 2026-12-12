import { Download } from "lucide-react";
import { site } from "@/data/site";

type Props = { variant?: "outline" | "primary"; className?: string; label?: string };

/** Downloads the CV. Renders nothing until `site.resumeUrl` is set, so there is no dead button. */
export default function ResumeButton({ variant = "outline", className = "", label = "Download Resume" }: Props) {
  if (!site.resumeUrl) return null;
  const cls = `btn ${variant === "primary" ? "btn-primary" : "btn-outline"} ${className}`;
  return (
    <a href={site.resumeUrl} download className={cls}>
      <Download className="h-4 w-4" aria-hidden /> {label}
    </a>
  );
}
