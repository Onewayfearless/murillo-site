"use client";
import { useCallback, useEffect, useState } from "react";
import type { Booking, BookingStatus, Content } from "@/lib/types";
import { crewPhones, ownerAlertText, personalThanks, prettyPhone, smsHref } from "@/lib/messages";

const STATUSES: [BookingStatus, string][] = [
  ["new", "New"],
  ["scheduled", "Scheduled"],
  ["done", "Done"],
  ["archived", "Archived"],
];

function prettyDay(day: string) {
  const d = new Date(day + "T12:00:00");
  return isNaN(d.getTime()) ? day : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export default function BookingsTab({ onCount, c }: { onCount: (n: number) => void; c: Content }) {
  const crew = crewPhones(c.booking.alertPhones, c.business.phone);
  const [items, setItems] = useState<Booking[] | null>(null);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState<BookingStatus | "all">("new");

  const load = useCallback(async () => {
    setErr("");
    try {
      const res = await fetch("/api/admin/bookings", { cache: "no-store" });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setItems(data.bookings);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't load bookings");
      setItems([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    if (items) onCount(items.filter((b) => b.status === "new").length);
  }, [items, onCount]);

  async function save(b: Booking) {
    setItems((list) => (list || []).map((x) => (x.pathname === b.pathname ? b : x)));
    await fetch("/api/admin/bookings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ booking: b }) });
  }
  async function remove(b: Booking) {
    if (!confirm(`Delete ${b.name}'s booking for good?`)) return;
    setItems((list) => (list || []).filter((x) => x.pathname !== b.pathname));
    await fetch("/api/admin/bookings", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: b.url }) });
  }

  const list = (items || []).filter((b) => filter === "all" || b.status === filter);
  const n = (s: BookingStatus) => (items || []).filter((b) => b.status === s).length;

  return (
    <div>
      <div className="ad-row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
        <div className="ad-h">Bookings</div>
        <button className="ad-btn sm" onClick={load}>Refresh</button>
      </div>
      <p className="ad-sub">Every estimate request from the website. You also get an email for each one.</p>
      <div className="chips">
        {STATUSES.map(([s, label]) => (
          <button key={s} className={`chip ${filter === s ? "on" : ""}`} onClick={() => setFilter(s)}>
            {label} <small>{n(s)}</small>
          </button>
        ))}
        <button className={`chip ${filter === "all" ? "on" : ""}`} onClick={() => setFilter("all")}>
          All <small>{items?.length || 0}</small>
        </button>
      </div>
      {err && <p className="err">{err}</p>}
      {items === null && <p className="muted">Loading…</p>}
      {items && list.length === 0 && <div className="ad-card muted">Nothing here yet.</div>}
      {list.map((b) => {
        const digits = b.phone.replace(/\D/g, "");
        return (
          <div className={`ad-bk ${b.status === "new" ? "new" : ""}`} key={b.pathname}>
            <div className="ad-bk-top">
              <div>
                <div className="ad-bk-name">{b.name}</div>
                <div className="ad-bk-when">
                  {prettyDay(b.day)} · {b.window}
                </div>
                <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                  Booked {new Date(b.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </div>
              </div>
              <div className="ad-row">
                <a className="ad-btn pri" href={`tel:${digits}`}>Call</a>
                <a className="ad-btn" href={`sms:${digits}`}>Text</a>
                {b.email && <a className="ad-btn" href={`mailto:${b.email}`}>Email</a>}
                <select className="ad-in" style={{ width: "auto", minHeight: 40 }} value={b.status} onChange={(e) => save({ ...b, status: e.target.value as BookingStatus })}>
                  {STATUSES.map(([s, label]) => <option key={s} value={s}>{label}</option>)}
                </select>
              </div>
            </div>
            <div className="ad-bk-meta">
              <div><span>Phone</span>{b.phone}</div>
              {b.email && <div><span>Email</span>{b.email}</div>}
              {(b.address || b.city) && (
                <div>
                  <span>Address</span>
                  <a href={`https://maps.google.com/?q=${encodeURIComponent(`${b.address}, ${b.city}`)}`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                    {[b.address, b.city].filter(Boolean).join(", ")}
                  </a>
                </div>
              )}
              {b.services.length > 0 && <div><span>Project</span>{b.services.join(", ")}</div>}
            </div>
            {b.details && <p style={{ whiteSpace: "pre-wrap", marginBottom: 12, fontSize: 14.5 }}>{b.details}</p>}
            <div className="ad-row" style={{ marginBottom: 12 }}>
              <a className="ad-btn pri" href={smsHref(b.phone, personalThanks(c.booking.customerText, b))}>Text thank-you</a>
              {(crew.length ? crew : [""]).map((p) => (
                <a key={p} className="ad-btn" href={smsHref(p, ownerAlertText(b))}>{p ? `Text job to ${prettyPhone(p)}` : "Text job to someone"}</a>
              ))}
            </div>
            {b.alerts && (
              <div className="ad-row" style={{ marginBottom: 12, fontSize: 12.5 }}>
                {Object.entries(b.alerts).map(([k, v]) => (
                  <span key={k} title={v} style={{ padding: "3px 9px", borderRadius: 99, background: v === "ok" ? "rgba(120,200,120,.15)" : v === "off" ? "rgba(255,255,255,.06)" : "rgba(255,120,90,.15)", color: v === "ok" ? "#9be09b" : v === "off" ? "#a69e92" : "#ffa48a" }}>
                    {v === "ok" ? "✓" : v === "off" ? "–" : "✕"} {k}
                  </span>
                ))}
              </div>
            )}
            {b.photos.length > 0 && (
              <div className="ad-bk-photos">
                {b.photos.map((p) => (
                  <a key={p} href={p} target="_blank" rel="noopener noreferrer"><img src={p} alt="" loading="lazy" /></a>
                ))}
              </div>
            )}
            <div className="ad-row">
              <input
                className="ad-in"
                style={{ flex: 1 }}
                placeholder="Private notes (only you see these)"
                defaultValue={b.notes}
                onBlur={(e) => e.target.value !== b.notes && save({ ...b, notes: e.target.value })}
              />
              <button className="ad-btn sm danger" onClick={() => remove(b)}>Delete</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
