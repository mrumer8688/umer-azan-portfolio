
/** Editorial section label row: "/ LABEL ──────── TAG". */
export default function SectionLabel({ label, tag, className = "" }) {
  return (
    <div className={`ed-label-row ${className}`}>
      <p className="eyebrow shrink-0">{label}</p>
      <span aria-hidden className="ed-rule" />
      {tag && <p className="ed-tag hidden sm:block">{tag}</p>}
    </div>
  );
}
