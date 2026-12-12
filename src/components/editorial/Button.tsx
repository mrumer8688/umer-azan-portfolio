import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "outline";
  /** Show the diagonal arrow after the label (default true) */
  arrow?: boolean;
  className?: string;
  external?: boolean;
};

/** Editorial button: square-cornered, uppercase, letter-spaced, with a diagonal arrow. */
export default function Button({ href, children, variant = "primary", arrow = true, className = "", external }: Props) {
  const cls = `btn btn-${variant} ${className}`;
  const inner = (
    <>
      {children}
      {arrow && <ArrowUpRight aria-hidden className="h-4 w-4" />}
    </>
  );
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
