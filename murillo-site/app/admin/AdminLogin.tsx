"use client";
import { useState } from "react";

export default function AdminLogin({ configured }: { configured: boolean }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(configured ? "" : "Set ADMIN_PASSWORD in Vercel first (see SETUP.md).");
  const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok) window.location.reload();
    else {
      setErr(data.error || "Couldn't log in.");
      setBusy(false);
    }
  }
  return (
    <div className="ad-login">
      <form onSubmit={go}>
        <div className="logo">
          <span className="logo-mark">M</span>
          <span className="logo-txt">Murillo Renovation<small>Admin</small></span>
        </div>
        <h1 className="display">Log in</h1>
        <p className="muted" style={{ marginBottom: 20, fontSize: 14.5 }}>Only you can get in here.</p>
        <label className="ad-f">
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        </label>
        {err && <p className="err">{err}</p>}
        <button className="btn btn-accent" style={{ width: "100%", marginTop: 18 }} disabled={busy || !pw}>
          {busy ? "Checking…" : "Enter"}
        </button>
      </form>
    </div>
  );
}
