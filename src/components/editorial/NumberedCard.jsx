import { Fragment } from "react";
import { ArrowRight } from "lucide-react";

/** Numbered editorial card: "01 /", orange icon, serif title, one line of text, arrow. */
export default function NumberedCard({ index, title, text, icon, children, showArrow = true, className = "" }) {
  return (
    <article className={`ed-card ${className}`}>
      <div className="flex items-center gap-4">
        <span className="ed-card-num">{String(index).padStart(2, "0")} /</span>
        {icon && <span className="text-orange" aria-hidden>{icon}</span>}
      </div>
      {/* Each word kept whole, so FRONT-END never splits at the hyphen */}
      <h3 className="ed-card-title">
        {title.split(" ").map((w, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className="whitespace-nowrap">{w}</span>
          </Fragment>
        ))}
      </h3>
      {text && <p className="text-[0.95rem] leading-relaxed text-cream/80">{text}</p>}
      {children}
      {showArrow && <ArrowRight aria-hidden className="ed-card-arrow h-5 w-5 text-cream" />}
    </article>
  );
}
