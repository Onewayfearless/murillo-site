"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IArrow, IChevL, IChevR, IX } from "./Icons";

export type GPhoto = { id: string; url: string; thumb: string; caption: string; category: string; w?: number; h?: number };
type Cat = { id: string; name: string };

export default function Gallery({
  photos,
  categories,
  initialCat = "all",
  filters = true,
  pageSize = 40,
  moreHref,
  moreLabel,
}: {
  photos: GPhoto[];
  categories: Cat[];
  initialCat?: string;
  filters?: boolean;
  pageSize?: number;
  moreHref?: string;
  moreLabel?: string;
}) {
  const [cat, setCat] = useState(initialCat);
  const [shown, setShown] = useState(pageSize);
  const [open, setOpen] = useState<number | null>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of photos) m[p.category] = (m[p.category] || 0) + 1;
    return m;
  }, [photos]);
  const list = useMemo(() => (cat === "all" ? photos : photos.filter((p) => p.category === cat)), [photos, cat]);
  const visible = list.slice(0, shown);
  const catName = (id: string) => categories.find((c) => c.id === id)?.name || "";

  // Auto-load more as you scroll (portfolio page)
  useEffect(() => {
    if (moreHref || !sentinel.current) return;
    const el = sentinel.current;
    const io = new IntersectionObserver((es) => {
      if (es[0].isIntersecting) setShown((s) => s + pageSize);
    }, { rootMargin: "800px" });
    io.observe(el);
    return () => io.disconnect();
  }, [moreHref, pageSize, cat]);

  const pick = (id: string) => {
    setCat(id);
    setShown(pageSize);
    if (!moreHref) {
      const u = new URL(window.location.href);
      if (id === "all") u.searchParams.delete("c");
      else u.searchParams.set("c", id);
      window.history.replaceState(null, "", u.toString());
    }
  };

  const step = useCallback((d: number) => setOpen((o) => (o == null ? o : (o + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open == null) return;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [open, step]);

  const touchX = useRef<number | null>(null);
  const cur = open != null ? list[open] : null;

  return (
    <>
      {filters && (
        <div className="chips" role="toolbar" aria-label="Filter photos">
          <button className={`chip ${cat === "all" ? "on" : ""}`} onClick={() => pick("all")}>
            All <small>{photos.length}</small>
          </button>
          {categories
            .filter((c) => counts[c.id])
            .map((c) => (
              <button key={c.id} className={`chip ${cat === c.id ? "on" : ""}`} onClick={() => pick(c.id)}>
                {c.name} <small>{counts[c.id]}</small>
              </button>
            ))}
        </div>
      )}
      <div className="masonry">
        {visible.map((p, i) => (
          <button
            key={p.id}
            className="tile"
            onClick={() => setOpen(i)}
            aria-label={p.caption || "Open photo"}
            data-reveal="up"
            style={{ "--d": `${(i % 4) * 0.07}s`, "--rot": `${((i % 3) - 1) * 1.5}deg` } as React.CSSProperties}
          >
            <img
              src={p.thumb || p.url}
              alt={p.caption || catName(p.category) || "Project photo"}
              loading={i < 8 ? "eager" : "lazy"}
              decoding="async"
              width={p.w}
              height={p.h}
            />
            {(p.caption || catName(p.category)) && <span className="cap">{p.caption || catName(p.category)}</span>}
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="muted">No photos here yet.</p>}
      {moreHref ? (
        <div className="center">
          <Link className="btn btn-dark" href={moreHref}>
            {moreLabel || "See all photos"} <IArrow />
          </Link>
        </div>
      ) : (
        <div ref={sentinel} style={{ height: 1 }} />
      )}

      {cur && (
        <div
          className="lb"
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onClick={(e) => e.target === e.currentTarget && setOpen(null)}
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current == null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <img src={cur.url} alt={cur.caption || "Project photo"} />
          <div className="lb-cap">
            {[cur.caption, catName(cur.category)].filter(Boolean).join(" · ")} — {(open ?? 0) + 1} / {list.length}
          </div>
          <button className="lb-btn lb-x" aria-label="Close" onClick={() => setOpen(null)}><IX /></button>
          <button className="lb-btn lb-p" aria-label="Previous" onClick={() => step(-1)}><IChevL /></button>
          <button className="lb-btn lb-n" aria-label="Next" onClick={() => step(1)}><IChevR /></button>
        </div>
      )}
    </>
  );
}
