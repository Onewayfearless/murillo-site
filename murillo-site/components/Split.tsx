import { Fragment } from "react";

/** Splits text into words that slide up one after another (see .sw in globals.css). */
export default function Split({ text, start = 0 }: { text: string; start?: number }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sw">
            <span style={{ "--i": start + i } as React.CSSProperties}>{w}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}
