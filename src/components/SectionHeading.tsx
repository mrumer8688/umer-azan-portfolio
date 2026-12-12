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
      <h2
        id={id}
        className="mt-4 text-[clamp(2rem,4.2vw,2.9rem)] font-bold leading-[1.08] tracking-tight text-white text-balance"
      >
        <FoldHeading title={title} highlight={highlight} />
      </h2>
      {(text || children) && (
        <Reveal y={30} delay={0.15}>
          {text && <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">{text}</p>}
          {children}
        </Reveal>
      )}
    </div>
  );
}
