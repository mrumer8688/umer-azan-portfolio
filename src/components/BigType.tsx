/** The large "developer  portfolio" display typography from the reference. */
export default function BigType({ className = "" }: { className?: string }) {
  const size = "text-[18vw] md:text-[min(8.6vw,8.9rem)]";
  return (
    <div
      aria-hidden
      className={`pointer-events-none flex flex-col gap-0 md:flex-row md:items-end md:justify-between md:gap-6 ${className}`}
    >
      <span className={`big-type pb-[0.08em] ${size}`}>developer</span>
      <span className={`big-type self-end pb-[0.08em] ${size}`}>portfolio</span>
    </div>
  );
}
