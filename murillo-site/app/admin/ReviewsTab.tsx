"use client";
import { useState } from "react";
import type { Content, Review } from "@/lib/types";
import { uid } from "@/lib/client";
import { Area, Field, ListEditor, Patch, Toggle } from "./ui";

type Test = { ok: boolean; error?: string; rating?: number | null; count?: number | null; placeId?: string; reviews?: Review[] };

export default function ReviewsTab({ c, patch }: { c: Content; patch: Patch }) {
  const [test, setTest] = useState<Test | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/google-test", { cache: "no-store" });
      const data = (await res.json()) as Test;
      setTest(data);
      if (data.ok && data.placeId && !c.reviews.placeId) patch((d) => { d.reviews.placeId = data.placeId || ""; });
    } catch {
      setTest({ ok: false, error: "Couldn't reach the server." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="ad-h">Reviews</div>
      <p className="ad-sub">Google reviews load on their own (Google shows up to 5 at a time). You can also add reviews yourself.</p>

      <div className="ad-card">
        <h3>
          Google reviews
          <Toggle label="Show on site" checked={c.reviews.showGoogle} onChange={(v) => patch((d) => { d.reviews.showGoogle = v; })} />
        </h3>
        <div className="ad-grid">
          <Field full label="Your Google review link (for the 'Leave a review' button)" value={c.business.googleReviewUrl} onChange={(v) => patch((d) => { d.business.googleReviewUrl = v; })} />
          <Field full label="Google Place ID (leave blank and press Test — it finds it for you)" value={c.reviews.placeId} onChange={(v) => patch((d) => { d.reviews.placeId = v.trim(); })} />
        </div>
        <div className="ad-row" style={{ marginTop: 14 }}>
          <button className="ad-btn pri" onClick={run} disabled={busy}>{busy ? "Checking Google…" : "Test Google connection"}</button>
        </div>
        {test && (
          <div style={{ marginTop: 16 }}>
            {test.ok ? (
              <p style={{ color: "#8be28b", fontWeight: 600 }}>
                Connected ✓ {test.rating != null && `${test.rating}★ from ${test.count} reviews.`} {test.placeId && <span className="muted">Place ID: {test.placeId}</span>}
              </p>
            ) : (
              <p className="err">Not connected: {test.error}</p>
            )}
            {(test.reviews || []).map((r) => {
              const hidden = c.reviews.hidden.includes(r.id);
              return (
                <div className="ad-item" key={r.id} style={{ opacity: hidden ? 0.5 : 1 }}>
                  <div className="ad-item-head">
                    <span>{r.name} · {"★".repeat(r.rating)} · {r.when}</span>
                    <button
                      className="ad-btn sm"
                      onClick={() => patch((d) => { d.reviews.hidden = hidden ? d.reviews.hidden.filter((x) => x !== r.id) : [...d.reviews.hidden, r.id]; })}
                    >
                      {hidden ? "Show it" : "Hide it"}
                    </button>
                  </div>
                  <p style={{ fontSize: 14.5 }}>{r.text}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="ad-card">
        <h3>Reviews you add yourself</h3>
        <ListEditor
          items={c.reviews.manual}
          onChange={(v) => patch((d) => { d.reviews.manual = v; })}
          make={() => ({ id: uid(), name: "", rating: 5, text: "", date: new Date().toISOString().slice(0, 10) })}
          addLabel="Add review"
          itemLabel={(r) => r.name || "New review"}
          render={(r, up) => (
            <>
              <Field label="Client name" value={r.name} onChange={(v) => up({ name: v })} />
              <label className="ad-f">
                <span>Stars</span>
                <select value={r.rating} onChange={(e) => up({ rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
                </select>
              </label>
              <Area label="What they said" value={r.text} onChange={(v) => up({ text: v })} />
              <Field label="Date" type="date" value={r.date} onChange={(v) => up({ date: v })} />
            </>
          )}
        />
      </div>
    </div>
  );
}
