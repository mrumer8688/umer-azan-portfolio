import { Fragment } from "react";

/** Renders text with each word kept whole, so condensed titles never split at a hyphen (e.g. FULL-STACK). */
export default function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="whitespace-nowrap">{w}</span>
        </Fragment>
      ))}
    </>
  );
}
