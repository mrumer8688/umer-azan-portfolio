import Link from "next/link";

/**
 * "UA | UMER AZAN" logo (stacked lockup): cream U, orange A, an orange divider, then the full name
 * stacked in Anton. Built from live text so it stays crisp at any size and uses the site's fonts.
 */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/#home" aria-label="Umer Azan, home" className={`ua-logo group ${className}`}>
      <span aria-hidden className="ua-logo-mark">
        <span className="text-cream">U</span>
        <span className="text-orange">A</span>
      </span>
      <span aria-hidden className="ua-logo-rule" />
      <span aria-hidden className="ua-logo-name">
        <span>Umer</span>
        <span>Azan</span>
      </span>
    </Link>
  );
}
