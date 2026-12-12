import { Download } from "lucide-react";
import { site } from "@/data/site";

type Props = { variant?: "outline" | "primary"; className?: string; label?: string };

/** Downloads the CV when one is configured; otherwise jumps to the resume card. */
export default function ResumeButton({ variant = "outline", className = "", label = "Download Resume" }: Props) {
  const cls = `btn ${variant === "primary" ? "btn-primary" : "btn-outline"} ${className}`;
  if (site.resumeUrl) {
    return (
      <a href={site.resumeUrl} download className={cls}>
        <Download className="h-4 w-4" aria-hidden /> {label}
      </a>
    );
  }
  return (
    <a href="/#resume" className={cls} title="Resume coming soon">
      <Download className="h-4 w-4" aria-hidden /> {label}
    </a>
  );
}
