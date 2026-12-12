/** Decorative flowing orange contour lines (pure SVG, slow drift). */
export default function ContourLines({ className = "" }: { className?: string }) {
  const lines = Array.from({ length: 18 }, (_, i) => i);
  const path = (i: number) => {
    const y = 40 + i * 22;
    const a = 30 + i * 2.5;
    return `M0 ${y} C 150 ${y - a}, 300 ${y + a}, 450 ${y} S 750 ${y - a}, 900 ${y} S 1200 ${y + a}, 1350 ${y} S 1650 ${y - a}, 1800 ${y}`;
  };
  return (
    <div aria-hidden className={`pointer-events-none overflow-hidden ${className}`}>
      <svg viewBox="0 0 1800 460" preserveAspectRatio="none" className="animate-waves h-full w-[200%]">
        <defs>
          <linearGradient id="cl" x1="0" x2="1">
            <stop offset="0" stopColor="#ff6a00" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#ff6a00" stopOpacity="0.12" />
            <stop offset="1" stopColor="#ff6a00" stopOpacity="0.55" />
          </linearGradient>
        </defs>
        {lines.map((i) => (
          <path key={i} d={path(i)} fill="none" stroke="url(#cl)" strokeWidth={1} />
        ))}
      </svg>
    </div>
  );
}
