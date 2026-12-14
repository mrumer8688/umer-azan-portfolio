import Link from "next/link";

/**
 * "UA | UMER AZAN" logo (stacked lockup): cream U, orange A, an orange divider, then the full name
 * stacked in Anton. Built from live text so it stays crisp at any size and uses the site's fonts.
 * Its accessible name comes from that text: "UA Umer Azan, home".
 */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/#home" className={`ua-logo group ${className}`}>
      <span className="ua-logo-mark">
        <span className="text-cream">U</span>
        <span className="text-orange">A</span>
      </span>
      <span aria-hidden className="ua-logo-rule" />
      <span className="ua-logo-name">
        <span className="sr-only"> </span>
        <span>Umer</span>
        <span className="sr-only"> </span>
        <span>Azan</span>
      </span>
      <span className="sr-only">, home</span>
    </Link>
  );
}
