"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Content } from "@/lib/types";
import BookingsTab from "./BookingsTab";
import PhotosTab from "./PhotosTab";
import HomeTab from "./HomeTab";
import ReviewsTab from "./ReviewsTab";
import SettingsTab from "./SettingsTab";

type Tab = "bookings" | "photos" | "home" | "reviews" | "settings";
const TABS: [Tab, string][] = [
  ["bookings", "Bookings"],
  ["photos", "Photos"],
  ["home", "Website text"],
  ["reviews", "Reviews"],
  ["settings", "Settings"],
];

export default function AdminApp({ initial }: { initial: Content }) {
  const [c, setC] = useState<Content>(initial);
  const latest = useRef<Content>(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [tab, setTab] = useState<Tab>("bookings");
  const [newCount, setNewCount] = useState(0);

  const patch = useCallback((fn: (d: Content) => void) => {
    setC((prev) => {
      const next = structuredClone(prev);
      fn(next);
      latest.current = next;
      return next;
    });
    setDirty(true);
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2600);
  };

  const save = useCallback(async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: latest.current }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        alert("You got logged out. Log in again (your changes are still on this page — copy anything important first).");
        return;
      }
      if (!res.ok || !data.ok) throw new Error(data.error || "Save failed");
      setDirty(false);
      flash("Saved ✓  Live on the site in a few seconds");
    } catch (e) {
      alert(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [save]);

  const onCount = useCallback((n: number) => setNewCount(n), []);

  return (
    <div className="ad">
      <div className="ad-top">
        <div className="ad-top-in">
          <a href="/" className="logo" target="_blank" rel="noopener noreferrer" title="Open the website">
            <span className="logo-mark">M</span>
            <span className="logo-txt ad-hide-sm">Admin<small>Murillo Renovation</small></span>
          </a>
          <div style={{ flex: 1 }} />
          <span className={`ad-status ${dirty ? "dirty" : ""}`}>{saving ? "Saving…" : dirty ? "Unsaved changes" : "All saved"}</span>
          <a className="ad-btn ad-hide-sm" href="/" target="_blank" rel="noopener noreferrer">View site</a>
          <button className="ad-btn pri" onClick={save} disabled={!dirty || saving}>
            Save
          </button>
        </div>
        <div className="ad-tabs">
          {TABS.map(([id, label]) => (
            <button key={id} className={`ad-tab ${tab === id ? "on" : ""}`} onClick={() => setTab(id)}>
              {label}
              {id === "bookings" && newCount > 0 && <span className="ad-badge">{newCount}</span>}
            </button>
          ))}
        </div>
      </div>
      <main className="ad-main">
        <div style={{ display: tab === "bookings" ? "block" : "none" }}>
          <BookingsTab onCount={onCount} c={c} />
        </div>
        {tab === "photos" && <PhotosTab c={c} patch={patch} saveNow={save} />}
        {tab === "home" && <HomeTab c={c} patch={patch} />}
        {tab === "reviews" && <ReviewsTab c={c} patch={patch} />}
        {tab === "settings" && <SettingsTab c={c} patch={patch} />}
      </main>
      {toast && <div className="ad-toast">{toast}</div>}
    </div>
  );
}
