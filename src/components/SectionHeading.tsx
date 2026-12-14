import FoldHeading from "./FoldHeading";
import Reveal from "./Reveal";

type Props = {
  eyebrow: string;
  title: string;
  highlight: string;
  text?: string;
  id?: string;
  className?: string;
  children?: React.ReactNode;
};

export default function SectionHeading({ eyebrow, title, highlight, text, id, className = "", children }: Props) {
  return (
    <div className={className}>
      <Reveal y={24} blur={0} scale={1}>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      {/* Sized to the column: the longest word always fits on one line (see .t-h2-fit) */}
      <div className="fit-wrap">
        <h2
          id={id}
          className="t-h2 t-h2-fit mt-4 text-white text-balance"
          style={{ "--len": Math.max(...`${title} ${highlight}`.split(/\s+/).map((w) => w.length), 4) } as React.CSSProperties}
        >
          <FoldHeading title={title} highlight={highlight} />
        </h2>
      </div>
      {(text || children) && (
        <Reveal y={30} delay={0.15}>
          {text && <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-pretty text-muted">{text}</p>}
          {children}
        </Reveal>
      )}
    </div>
  );
}
