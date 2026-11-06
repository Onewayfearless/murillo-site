"use client";
import { useMemo, useRef, useState } from "react";
import type { Content, Photo } from "@/lib/types";
import { pool, uid } from "@/lib/client";
import { Patch, newPhoto, uploadPhotoFile, PhotoPicker } from "./ui";

export default function PhotosTab({ c, patch, saveNow }: { c: Content; patch: Patch; saveNow: () => void }) {
  const [filter, setFilter] = useState("all");
  const [upCat, setUpCat] = useState(c.categories[0]?.id || "");
  const [upFeat, setUpFeat] = useState(true);
  const [over, setOver] = useState(false);
  const [prog, setProg] = useState<{ done: number; total: number; errors: string[] } | null>(null);
  const [sel, setSel] = useState<string[]>([]);
  const [show, setShow] = useState(60);
  const [coverFor, setCoverFor] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  const list = useMemo(() => {
    if (filter === "all") return c.photos;
    if (filter === "featured") return c.photos.filter((p) => p.featured);
    if (filter === "hero") return c.photos.filter((p) => p.hero);
    return c.photos.filter((p) => p.category === filter);
  }, [c.photos, filter]);

  const count = (id: string) => c.photos.filter((p) => p.category === id).length;
  const setPhoto = (id: string, ch: Partial<Photo>) =>
    patch((d) => {
      d.photos = d.photos.map((p) => (p.id === id ? { ...p, ...ch } : p));
    });
  const addPhotos = (ps: Photo[]) => patch((d) => { d.photos = [...ps, ...d.photos]; });

  async function upload(files: FileList | File[] | null) {
    if (!files) return;
    const arr = Array.from(files).filter((f) => f.type.startsWith("image/") || /\.(heic|heif)$/i.test(f.name));
    if (!arr.length) return;
    setProg({ done: 0, total: arr.length, errors: [] });
    const added: Photo[] = [];
    await pool(arr, 3, async (file) => {
      try {
        const up = await uploadPhotoFile(file);
        const p = newPhoto(up, upCat, upFeat);
        added.push(p);
        addPhotos([p]);
      } catch (e) {
        const msg = e instanceof Error ? e.message : `${file.name} failed`;
        setProg((s) => (s ? { ...s, errors: [...s.errors, msg] } : s));
      } finally {
        setProg((s) => (s ? { ...s, done: s.done + 1 } : s));
      }
    });
    if (added.length) setTimeout(saveNow, 50);
  }

  const toggleSel = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const bulk = (fn: (p: Photo) => Photo | null) =>
    patch((d) => {
      d.photos = d.photos.map((p) => (sel.includes(p.id) ? fn(p) : p)).filter(Boolean) as Photo[];
    });
  const move = (id: string, dir: number) =>
    patch((d) => {
      const i = d.photos.findIndex((p) => p.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= d.photos.length) return;
      [d.photos[i], d.photos[j]] = [d.photos[j], d.photos[i]];
    });

  return (
    <div>
      <div className="ad-h">Photos</div>
      <p className="ad-sub">
        {c.photos.length} photos. Upload as many as you want. ★ = shows on the homepage. &quot;Top&quot; = shows in the moving photo wall at the very top.
      </p>

      {/* Upload */}
      <div className="ad-card">
        <div className="ad-row" style={{ marginBottom: 14 }}>
          <label className="ad-f" style={{ minWidth: 200 }}>
            <span>New photos go in</span>
            <select value={upCat} onChange={(e) => setUpCat(e.target.value)}>
              {c.categories.map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </select>
          </label>
          <label className="ad-switch" style={{ marginTop: 18 }}>
            <input type="checkbox" checked={upFeat} onChange={(e) => setUpFeat(e.target.checked)} />
            Show on homepage too
          </label>
        </div>
        <div
          className={`ad-drop ${over ? "over" : ""}`}
          onClick={() => ref.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
        >
          <b>Drop photos here</b>
          <span className="muted">or tap to pick from your phone / computer. Select as many as you want at once.</span>
          <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { upload(e.target.files); e.target.value = ""; }} />
        </div>
        {prog && (
          <div>
            <div className="ad-progress"><div style={{ width: `${(prog.done / prog.total) * 100}%` }} /></div>
            <div className="ad-row" style={{ marginTop: 8, justifyContent: "space-between" }}>
              <span className="muted" style={{ fontSize: 14 }}>
                {prog.done < prog.total ? `Uploading ${prog.done} / ${prog.total}…` : `Done — ${prog.total - prog.errors.length} uploaded and saved.`}
              </span>
              {prog.done >= prog.total && <button className="ad-btn sm" onClick={() => setProg(null)}>OK</button>}
            </div>
            {prog.errors.map((er, i) => <p className="err" key={i}>{er}</p>)}
          </div>
        )}
      </div>

      {/* Categories */}
      <div className="ad-card">
        <h3>Categories</h3>
        {c.categories.map((cat, i) => (
          <div className="ad-row" key={cat.id} style={{ marginBottom: 8 }}>
            <input
              className="ad-in"
              style={{ flex: 1, minWidth: 160 }}
              value={cat.name}
              onChange={(e) => patch((d) => { d.categories[i].name = e.target.value; })}
            />
            <span className="muted" style={{ fontSize: 13, minWidth: 64 }}>{count(cat.id)} photos</span>
            <button className="ad-btn sm" onClick={() => setCoverFor(cat.id)}>{cat.cover ? "Change cover" : "Cover photo"}</button>
            <button className="ad-btn sm" disabled={i === 0} onClick={() => patch((d) => { [d.categories[i - 1], d.categories[i]] = [d.categories[i], d.categories[i - 1]]; })}>↑</button>
            <button className="ad-btn sm" disabled={i === c.categories.length - 1} onClick={() => patch((d) => { [d.categories[i + 1], d.categories[i]] = [d.categories[i], d.categories[i + 1]]; })}>↓</button>
            <button
              className="ad-btn sm danger"
              onClick={() => {
                if (c.categories.length < 2) return alert("You need at least one category.");
                const to = c.categories.find((x) => x.id !== cat.id)!;
                if (!confirm(`Delete "${cat.name}"? Its ${count(cat.id)} photos move to "${to.name}".`)) return;
                patch((d) => {
                  d.categories = d.categories.filter((x) => x.id !== cat.id);
                  d.photos = d.photos.map((p) => (p.category === cat.id ? { ...p, category: to.id } : p));
                });
              }}
            >
              Delete
            </button>
          </div>
        ))}
        <button className="ad-btn" onClick={() => patch((d) => { d.categories.push({ id: "c" + uid(), name: "New category" }); })}>+ Add category</button>
        {coverFor && (
          <PhotoPicker
            photos={c.photos.filter((p) => p.category === coverFor).concat(c.photos.filter((p) => p.category !== coverFor))}
            onAddPhotos={addPhotos}
            onClose={() => setCoverFor(null)}
            onPick={(u) => {
              const ph = c.photos.find((p) => p.url === u);
              patch((d) => {
                const cat = d.categories.find((x) => x.id === coverFor);
                if (cat) cat.cover = ph?.thumb || u;
              });
              setCoverFor(null);
            }}
          />
        )}
      </div>

      {/* Library */}
      <div className="chips">
        {[["all", `All (${c.photos.length})`], ["featured", "★ Homepage"], ["hero", "Top wall"], ...c.categories.map((x) => [x.id, `${x.name} (${count(x.id)})`])].map(([id, name]) => (
          <button key={id} className={`chip ${filter === id ? "on" : ""}`} onClick={() => { setFilter(id); setShow(60); }}>
            {name}
          </button>
        ))}
      </div>

      {sel.length > 0 && (
        <div className="ad-bulk">
          <b style={{ marginRight: 6 }}>{sel.length} selected</b>
          <select className="ad-in" style={{ width: "auto", minHeight: 36 }} value="" onChange={(e) => { const v = e.target.value; if (v) bulk((p) => ({ ...p, category: v })); }}>
            <option value="">Move to…</option>
            {c.categories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
          <button className="ad-btn sm" onClick={() => bulk((p) => ({ ...p, featured: true }))}>★ Homepage</button>
          <button className="ad-btn sm" onClick={() => bulk((p) => ({ ...p, featured: false }))}>Remove ★</button>
          <button className="ad-btn sm" onClick={() => bulk((p) => ({ ...p, hero: true }))}>Add to top</button>
          <button className="ad-btn sm" onClick={() => bulk((p) => ({ ...p, hero: false }))}>Remove from top</button>
          <button className="ad-btn sm danger" onClick={() => { if (confirm(`Delete ${sel.length} photos from the site?`)) { bulk(() => null); setSel([]); } }}>Delete</button>
          <button className="ad-btn sm" onClick={() => setSel([])}>Clear</button>
          <button className="ad-btn sm" onClick={() => setSel(list.map((p) => p.id))}>Select all {list.length}</button>
        </div>
      )}

      <div className="ad-photos">
        {list.slice(0, show).map((p) => (
          <div className={`ad-ph ${sel.includes(p.id) ? "sel" : ""}`} key={p.id}>
            <div className="ad-ph-img">
              <img src={p.thumb || p.url} alt="" loading="lazy" />
              <div className="ad-ph-flags">
                {p.featured && <span className="ad-flag f">★</span>}
                {p.hero && <span className="ad-flag">Top</span>}
              </div>
              <input type="checkbox" className="ad-ph-sel" checked={sel.includes(p.id)} onChange={() => toggleSel(p.id)} aria-label="Select photo" />
            </div>
            <div className="ad-ph-body">
              <input placeholder="Caption (optional)" value={p.caption} onChange={(e) => setPhoto(p.id, { caption: e.target.value })} />
              <select value={p.category} onChange={(e) => setPhoto(p.id, { category: e.target.value })}>
                {c.categories.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
              <div className="ad-ph-actions">
                <button className={p.featured ? "on" : ""} title="Show on homepage" onClick={() => setPhoto(p.id, { featured: !p.featured })}>★</button>
                <button className={p.hero ? "on" : ""} title="Show in top photo wall" onClick={() => setPhoto(p.id, { hero: !p.hero })}>Top</button>
                <button title="Move earlier" onClick={() => move(p.id, -1)}>←</button>
                <button title="Move later" onClick={() => move(p.id, 1)}>→</button>
                <button title="Delete" onClick={() => confirm("Delete this photo from the site?") && patch((d) => { d.photos = d.photos.filter((x) => x.id !== p.id); })}>🗑</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {list.length > show && (
        <div className="center">
          <button className="ad-btn" onClick={() => setShow(show + 60)}>Show more ({list.length - show} left)</button>
        </div>
      )}
    </div>
  );
}
