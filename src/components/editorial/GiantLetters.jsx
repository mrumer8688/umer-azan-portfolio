
/**
 * Huge decorative serif letters placed behind a section. Purely visual: hidden from
 * screen readers, never selectable, and sized with a maximum so it never forces overflow
 * (the parent section should be position: relative with overflow clipped).
 */
export default function GiantLetters({ text, faint = false, className = "", style }) {
  return (
    <span aria-hidden className={`ed-giant ${faint ? "is-faint" : ""} ${className}`} style={style}>
      {text}
    </span>
  );
}
