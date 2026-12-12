type Props = {
  /** Letters to show, "\n" starts a new line (e.g. "SK\nILLS") */
  text: string;
  /** Faint version for use behind body text */
  faint?: boolean;
  className?: string;
  style?: React.CSSProperties;
};

/**
 * Huge decorative serif letters placed behind a section. Purely visual: hidden from
 * screen readers, never selectable, and sized with a maximum so it never forces overflow
 * (the parent section should be position: relative with overflow clipped).
 */
export default function GiantLetters({ text, faint = false, className = "", style }: Props) {
  return (
    <span aria-hidden className={`ed-giant ${faint ? "is-faint" : ""} ${className}`} style={style}>
      {text}
    </span>
  );
}
