"use client";

import FoldText from "./rb/FoldText";

const inherit = { lineHeight: "inherit", letterSpacing: "inherit" } as const;

/** Section title that folds open, word by word, as it scrolls into view (React Bits FoldText). */
export default function FoldHeading({ title, highlight, delayHighlight = true }: { title: string; highlight: string; delayHighlight?: boolean }) {
  return (
    <>
      <FoldText
        text={title}
        splitBy="word"
        hinge="bottom"
        trigger="scroll"
        duration={0.8}
        stagger={0.09}
        fontSize="inherit"
        fontWeight="inherit"
        color="var(--color-cream)"
        style={inherit}
      />
      {/* Deliberate break: the highlighted words always start their own line, so no word is stranded. */}
      <br />
      <FoldText
        text={highlight}
        splitBy="char"
        hinge="top"
        foldStyle={delayHighlight ? "blinds" : "paper"}
        trigger="scroll"
        duration={0.7}
        stagger={0.05}
        fontSize="inherit"
        fontWeight="inherit"
        color="var(--color-orange)"
        className="fold-glow"
        style={inherit}
      />
    </>
  );
}
