type Props = {
  /** First line(s), in cream */
  lead: string;
  /** Last line, in orange */
  accent?: string;
  as?: "h1" | "h2";
  id?: string;
  className?: string;
};

/** Two-line uppercase serif heading: cream line, then an orange line (e.g. SELECTED / WORK). */
export default function EditorialHeading({ lead, accent, as: Tag = "h2", id, className = "" }: Props) {
  return (
    <Tag id={id} className={`ed-heading ${Tag === "h1" ? "is-h1" : ""} ${className}`}>
      <span className="ed-line">{lead}</span>
      {accent && <span className="ed-accent">{accent}</span>}
    </Tag>
  );
}
