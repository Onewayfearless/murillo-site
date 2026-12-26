"use client";
import { useEffect, useRef, useState } from "react";
import { resizeImage, uploadTo, uid } from "@/lib/client";
import { IArrow, ICheckBare } from "./Icons";

type Day = { key: string; dow: string; num: string; mon: string; label: string };
type Up = { id: string; preview: string; url?: string; error?: boolean };

const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function BookingForm({
  services,
  windows,
  closedDays,
  daysAhead,
  success,
}: {
  services: string[];
  windows: string[];
  closedDays: number[];
  daysAhead: number;
  success: string;
}) {
  const [days, setDays] = useState<Day[]>([]);
  const [day, setDay] = useState("");
  const [win, setWin] = useState(windows[0] || "Anytime");
  const [picked, setPicked] = useState<string[]>([]);
  const [f, setF] = useState({ name: "", phone: "", email: "", address: "", city: "", details: "", website: "" });
  const [ups, setUps] = useState<Up[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const out: Day[] = [];
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    for (let i = 1; out.length < Math.max(5, daysAhead) && i < 120; i++) {
      const x = new Date(d);
      x.setDate(d.getDate() + i);
      if (closedDays.includes(x.getDay())) continue;
      out.push({
        key: ymd(x),
        dow: x.toLocaleDateString("en-US", { weekday: "short" }),
        num: String(x.getDate()),
        mon: x.toLocaleDateString("en-US", { month: "short" }),
        label: x.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }),
      });
    }
    setDays(out);
  }, [closedDays, daysAhead]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: e.target.value }));

  const toggle = (s: string) => setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  async function addFiles(files: FileList | null) {
    if (!files) return;
    const list = Array.from(files).slice(0, Math.max(0, 8 - ups.length));
    for (const file of list) {
      const id = uid();
      const preview = URL.createObjectURL(file);
      setUps((u) => [...u, { id, preview }]);
      try {
        let blob: Blob = file;
        try {
          blob = (await resizeImage(file, 1600, 0.8)).blob;
        } catch {
          /* can't resize (e.g. HEIC on Windows) — send as-is */
        }
        const url = await uploadTo("/api/book/upload", blob, file.name);
        setUps((u) => u.map((x) => (x.id === id ? { ...x, url } : x)));
      } catch {
        setUps((u) => u.map((x) => (x.id === id ? { ...x, error: true } : x)));
      }
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!day) return setErr("Pick a day for the visit.");
    if (!f.name.trim()) return setErr("Add your name.");
    if (f.phone.replace(/\D/g, "").length < 10) return setErr("Add a phone number we can reach you at.");
    if (ups.some((u) => !u.url && !u.error)) return setErr("Hang on, your photos are still uploading.");
    setBusy(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, day, window: win, services: picked, photos: ups.filter((u) => u.url).map((u) => u.url) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e2) {
      setErr(e2 instanceof TypeError || !(e2 instanceof Error) ? "Couldn't send — check your connection or give us a call." : e2.message);
    } finally {
      setBusy(false);
    }
  }

  const dayLabel = days.find((d) => d.key === day)?.label || day;

  if (done) {
    return (
      <div className="form done reveal">
        <div className="check"><ICheckBare /></div>
        <h2 className="display">You&apos;re booked.</h2>
        <p>{success}</p>
        <div className="summary">
          <div><span className="muted">Day:</span> <b>{dayLabel}</b></div>
          <div><span className="muted">Time:</span> <b>{win}</b></div>
          {picked.length > 0 && <div><span className="muted">Project:</span> <b>{picked.join(", ")}</b></div>}
        </div>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <h3><span>1</span>What do you need?</h3>
      <div className="pills">
        {services.map((s) => (
          <button type="button" key={s} className={`pill ${picked.includes(s) ? "on" : ""}`} onClick={() => toggle(s)} aria-pressed={picked.includes(s)}>
            {s}
          </button>
        ))}
      </div>

      <h3><span>2</span>Pick a day</h3>
      <div className="days" role="listbox" aria-label="Day">
        {days.map((d) => (
          <button type="button" key={d.key} className={`day ${day === d.key ? "on" : ""}`} onClick={() => setDay(d.key)} aria-selected={day === d.key} role="option">
            <small>{d.dow}</small>
            <b>{d.num}</b>
            <small>{d.mon}</small>
          </button>
        ))}
      </div>
      <div className="pills" style={{ marginTop: 12 }}>
        {windows.map((w) => (
          <button type="button" key={w} className={`pill ${win === w ? "on" : ""}`} onClick={() => setWin(w)} aria-pressed={win === w}>
            {w}
          </button>
        ))}
      </div>

      <h3><span>3</span>Your info</h3>
      <div className="fields">
        <div className="f"><label htmlFor="b-name">Name</label><input id="b-name" autoComplete="name" value={f.name} onChange={set("name")} required /></div>
        <div className="f"><label htmlFor="b-phone">Phone</label><input id="b-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} required /></div>
        <div className="f full"><label htmlFor="b-email">Email (optional)</label><input id="b-email" type="email" autoComplete="email" value={f.email} onChange={set("email")} /></div>
        <div className="f"><label htmlFor="b-addr">Street address</label><input id="b-addr" autoComplete="street-address" value={f.address} onChange={set("address")} /></div>
        <div className="f"><label htmlFor="b-city">City</label><input id="b-city" autoComplete="address-level2" value={f.city} onChange={set("city")} /></div>
        <div className="f full"><label htmlFor="b-det">Tell us about the project</label><textarea id="b-det" placeholder="Rough size, what's there now, what you want…" value={f.details} onChange={set("details")} /></div>
      </div>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set("website")} name="website" />

      <h3><span>4</span>Photos (optional)</h3>
      <div className="upl">
        {ups.map((u) => (
          <div className="upl-item" key={u.id}>
            <img src={u.preview} alt="" />
            {!u.url && !u.error && <div className="spin">Uploading…</div>}
            {u.error && <div className="spin">Failed</div>}
            <button type="button" aria-label="Remove photo" onClick={() => setUps((x) => x.filter((y) => y.id !== u.id))}>×</button>
          </div>
        ))}
        {ups.length < 8 && (
          <button type="button" className="upl-add" onClick={() => fileRef.current?.click()}>
            + Add
            <br />
            photos
          </button>
        )}
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </div>

      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn btn-dark submit" disabled={busy}>
        {busy ? "Sending…" : <>Book my estimate <IArrow /></>}
      </button>
      <p className="muted" style={{ fontSize: 12.5, marginTop: 12, textAlign: "center" }}>
        By booking you agree to get texts about your estimate. Msg &amp; data rates may apply. Reply STOP to opt out.
      </p>
    </form>
  );
}
