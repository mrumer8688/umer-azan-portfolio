
/**
 * Two-line uppercase serif heading: cream line, then an orange line (e.g. SELECTED / WORK).
 * The size follows the type scale, but shrinks so the longest word always fits its column
 * on one line (no clipping, no words broken mid-way on small screens).
 */
export default function EditorialHeading({ lead, accent, as: Tag = "h2", id, className = "" }) {
  const longest = Math.max(...`${lead} ${accent ?? ""}`.split(/\s+/).map((w) => w.length), 4);
  return (
    <div className="ed-heading-wrap">
      <Tag id={id} className={`ed-heading ${Tag === "h1" ? "is-h1" : ""} ${className}`} style={{ "--len": longest }}>
        <span className="ed-line">{lead}</span>
        {accent && <span className="ed-accent">{accent}</span>}
      </Tag>
    </div>
  );
}
