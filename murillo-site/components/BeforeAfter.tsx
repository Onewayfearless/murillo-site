"use client";
import { useState } from "react";

export default function BeforeAfter({ before, after, caption }: { before: string; after: string; caption: string }) {
  const [x, setX] = useState(50);
  return (
    <figure className="ba" data-reveal="up">
      <div className="ba-frame" style={{ "--x": `${x}%` } as React.CSSProperties}>
        <img src={after} alt={`After: ${caption}`} loading="lazy" />
        <div className="ba-before">
          <img src={before} alt={`Before: ${caption}`} loading="lazy" />
        </div>
        <span className="ba-tag ba-tag-b">Before</span>
        <span className="ba-tag ba-tag-a">After</span>
        <div className="ba-line"><span>⟷</span></div>
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label={`Drag to compare before and after: ${caption}`} />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
