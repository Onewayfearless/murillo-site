"use client";
import { useRef, useState } from "react";
import type { Content, Photo } from "@/lib/types";
import { resizeImage, uploadTo, uid } from "@/lib/client";

export type Patch = (fn: (d: Content) => void) => void;

/** Resizes a photo in the browser and uploads a full + thumbnail version. */
export async function uploadPhotoFile(file: File): Promise<{ url: string; thumb: string; w?: number; h?: number }> {
  try {
    const full = await resizeImage(file, 2000, 0.84);
    const small = await resizeImage(file, 800, 0.8);
    const [url, thumb] = await Promise.all([
      uploadTo("/api/admin/upload", full.blob, file.name, { kind: "full" }),
      uploadTo("/api/admin/upload", small.blob, file.name, { kind: "thumb" }),
    ]);
    return { url, thumb, w: full.w, h: full.h };
  } catch (e) {
    // Browser couldn't read it (e.g. iPhone HEIC on Windows) — try the original file.
    if (file.size > 4.3 * 1024 * 1024) throw new Error(`${file.name}: can't read this photo type and it's too big to send as-is. Save it as JPG first.`);
    const url = await uploadTo("/api/admin/upload", file, file.name, { kind: "full" });
    if (!url) throw e;
    return { url, thumb: url };
  }
}

export function newPhoto(up: { url: string; thumb: string; w?: number; h?: number }, category: string, featured: boolean): Photo {
  return { id: uid(), url: up.url, thumb: up.thumb, w: up.w, h: up.h, caption: "", category, featured, hero: false, createdAt: new Date().toISOString() };
}

export function Field({
  label,
  value,
  onChange,
  full,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  full?: boolean;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className={`ad-f ${full ? "full" : ""}`}>
      <span>{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Area({ label, value, onChange, full = true, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; full?: boolean; rows?: number }) {
  return (
    <label className={`ad-f ${full ? "full" : ""}`}>
      <span>{label}</span>
      <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="ad-switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function PhotoPicker({
  photos,
  onPick,
  onClose,
  onAddPhotos,
}: {
  photos: Photo[];
  onPick: (url: string) => void;
  onClose: () => void;
  onAddPhotos: (p: Photo[]) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(120);
  async function upload(files: FileList | null) {
    if (!files?.[0]) return;
    setBusy(true);
    try {
      const up = await uploadPhotoFile(files[0]);
      const p = newPhoto(up, "progress", false);
      onAddPhotos([p]);
      onPick(p.url);
    } catch (e) {
      alert(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ad-modal" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ad-modal-in">
        <div className="ad-modal-head">
          <b>Choose a photo</b>
          <div className="ad-row">
            <button className="ad-btn pri" disabled={busy} onClick={() => ref.current?.click()}>
              {busy ? "Uploading…" : "Upload new"}
            </button>
            <button className="ad-btn" onClick={onClose}>Close</button>
          </div>
          <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files)} />
        </div>
        <div className="ad-modal-body">
          <div className="ad-pickgrid">
            {photos.slice(0, show).map((p) => (
              <button key={p.id} onClick={() => onPick(p.url)} title={p.caption}>
                <img src={p.thumb || p.url} alt="" loading="lazy" />
              </button>
            ))}
          </div>
          {photos.length > show && (
            <div className="center" style={{ marginTop: 14 }}>
              <button className="ad-btn" onClick={() => setShow(show + 120)}>Show more</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ImageField({
  label,
  value,
  onChange,
  photos,
  onAddPhotos,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  photos: Photo[];
  onAddPhotos: (p: Photo[]) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ad-f full">
      <span>{label}</span>
      <div className="ad-imgpick">
        {value ? <img src={value} alt="" /> : <div className="ph" />}
        <div className="ad-row">
          <button type="button" className="ad-btn sm" onClick={() => setOpen(true)}>
            {value ? "Change photo" : "Choose photo"}
          </button>
          {value && (
            <button type="button" className="ad-btn sm danger" onClick={() => onChange("")}>
              Remove
            </button>
          )}
        </div>
      </div>
      {open && (
        <PhotoPicker
          photos={photos}
          onAddPhotos={onAddPhotos}
          onClose={() => setOpen(false)}
          onPick={(u) => {
            onChange(u);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

/** Add / remove / reorder a list of things (services, FAQ, steps…). */
export function ListEditor<T extends { id: string }>({
  items,
  onChange,
  make,
  render,
  addLabel,
  itemLabel,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  render: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
  addLabel: string;
  itemLabel: (item: T, i: number) => string;
}) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const n = [...items];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };
  return (
    <div>
      {items.map((it, i) => (
        <div className="ad-item" key={it.id}>
          <div className="ad-item-head">
            <span>{itemLabel(it, i)}</span>
            <div className="ad-row">
              <button type="button" className="ad-btn sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" className="ad-btn sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down">↓</button>
              <button
                type="button"
                className="ad-btn sm danger"
                onClick={() => confirm("Delete this?") && onChange(items.filter((x) => x.id !== it.id))}
              >
                Delete
              </button>
            </div>
          </div>
          <div className="ad-grid">{render(it, (patch) => onChange(items.map((x) => (x.id === it.id ? { ...x, ...patch } : x))))}</div>
        </div>
      ))}
      <button type="button" className="ad-btn" onClick={() => onChange([...items, make()])}>
        + {addLabel}
      </button>
    </div>
  );
}

/** Edit a list of plain text lines (one per line). */
export function LinesField({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join("\n"));
  return (
    <label className="ad-f full">
      <span>{label} (one per line)</span>
      <textarea
        rows={Math.min(14, Math.max(3, value.length + 1))}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean));
        }}
      />
    </label>
  );
}
