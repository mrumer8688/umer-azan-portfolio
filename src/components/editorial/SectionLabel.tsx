type Props = {
  /** Left label, shown after an orange slash: "/ SERVICES" */
  label: string;
  /** Optional right-hand tag with an orange underline, e.g. "What I do" */
  tag?: string;
  className?: string;
};

/** Editorial section label row: "/ LABEL ──────── TAG". */
export default function SectionLabel({ label, tag, className = "" }: Props) {
  return (
    <div className={`ed-label-row ${className}`}>
      <p className="eyebrow shrink-0">{label}</p>
      <span aria-hidden className="ed-rule" />
      {tag && <p className="ed-tag hidden sm:block">{tag}</p>}
    </div>
  );
}
