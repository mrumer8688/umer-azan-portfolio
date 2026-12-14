import Link from "next/link";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/#home" aria-label="Umer.dev home" className={`group inline-flex min-h-11 items-center gap-1.5 ${className}`}>
      <span aria-hidden className="text-[1.35rem] font-extrabold italic tracking-[-0.18em] text-brand transition-transform group-hover:-skew-x-6">
        //
      </span>
      <span className="font-display text-[1.5rem] leading-none tracking-[0.02em] text-white">Umer.dev</span>
    </Link>
  );
}
