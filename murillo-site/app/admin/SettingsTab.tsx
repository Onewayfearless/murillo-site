"use client";
import type { Content } from "@/lib/types";
import { Field, LinesField, Patch, Area, Toggle } from "./ui";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const COLORS = ["#b8924f", "#c9a96e", "#9c7a3c", "#111111", "#1f3a5f", "#2f5d46", "#8a2c2c"];

export default function SettingsTab({ c, patch }: { c: Content; patch: Patch }) {
  const B = (key: keyof Content["business"], label: string, type = "text") => (
    <Field key={key} label={label} type={type} value={c.business[key]} onChange={(v) => patch((d) => { d.business[key] = v; })} />
  );
  return (
    <div>
      <div className="ad-h">Settings</div>
      <p className="ad-sub">Business info, booking rules, colors and Google search text.</p>

      <div className="ad-card">
        <h3>Business info</h3>
        <div className="ad-grid">
          {B("name", "Business name")}
          {B("phone", "Phone number", "tel")}
          {B("email", "Email")}
          {B("hours", "Hours")}
          {B("city", "City")}
          {B("state", "State")}
          {B("licenseLine", "License / insurance line")}
          {B("googleReviewUrl", "Google review link")}
          {B("instagram", "Instagram link")}
          {B("facebook", "Facebook link")}
        </div>
      </div>

      <div className="ad-card">
        <h3>Booking</h3>
        <div className="ad-grid">
          <Field full label="Send booking emails to" value={c.booking.notifyEmail} onChange={(v) => patch((d) => { d.booking.notifyEmail = v.trim(); })} />
          <LinesField label="Who hears about bookings (you, your dad…). One phone number per line" value={c.booking.alertPhones} onChange={(v) => patch((d) => { d.booking.alertPhones = v; })} />
          <Area label="Thank-you text to the customer ({name}, {day} and {time} fill in automatically)" value={c.booking.customerText} onChange={(v) => patch((d) => { d.booking.customerText = v; })} />
          <div className="ad-f full"><Toggle label="Send texts automatically (needs a paid Twilio account). Off = free: tap a button and it sends from your own phone" checked={c.booking.autoTexts} onChange={(v) => patch((d) => { d.booking.autoTexts = v; })} /></div>
          <div className="ad-f full"><Toggle label="Also email the customer a thank-you (if they gave an email)" checked={c.booking.emailCustomer} onChange={(v) => patch((d) => { d.booking.emailCustomer = v; })} /></div>
          <div className="ad-f full">
            <span>Days you DON&apos;T do estimates</span>
            <div className="ad-row">
              {DAYS.map((name, i) => {
                const off = c.booking.closedDays.includes(i);
                return (
                  <button
                    key={name}
                    type="button"
                    className={`chip ${off ? "on" : ""}`}
                    onClick={() => patch((d) => { d.booking.closedDays = off ? d.booking.closedDays.filter((x) => x !== i) : [...d.booking.closedDays, i]; })}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
          </div>
          <Field label="How many days ahead people can book" type="number" value={c.booking.daysAhead} onChange={(v) => patch((d) => { d.booking.daysAhead = Math.max(3, Math.min(90, Number(v) || 21)); })} />
          <LinesField label="Time choices" value={c.booking.windows} onChange={(v) => patch((d) => { d.booking.windows = v.length ? v : ["Anytime"]; })} />
        </div>
      </div>

      <div className="ad-card">
        <h3>Main color</h3>
        <div className="ad-colors">
          {COLORS.map((col) => (
            <button key={col} type="button" aria-label={col} className={c.theme.accent === col ? "on" : ""} style={{ background: col }} onClick={() => patch((d) => { d.theme.accent = col; })} />
          ))}
          <input type="color" value={c.theme.accent} onChange={(e) => patch((d) => { d.theme.accent = e.target.value; })} style={{ width: 44, height: 36, background: "none", border: 0 }} aria-label="Custom color" />
        </div>
      </div>

      <div className="ad-card">
        <h3>Google search text</h3>
        <div className="ad-grid">
          <Field full label="Page title (shows in Google + the browser tab)" value={c.seo.title} onChange={(v) => patch((d) => { d.seo.title = v; })} />
          <Area label="Description (shows under the title in Google)" value={c.seo.description} onChange={(v) => patch((d) => { d.seo.description = v; })} />
        </div>
      </div>

      <div className="ad-card">
        <h3>Account</h3>
        <p className="muted" style={{ fontSize: 14.5, marginBottom: 12 }}>
          To change the admin password, change ADMIN_PASSWORD in Vercel → Settings → Environment Variables, then redeploy.
        </p>
        <button
          className="ad-btn"
          onClick={async () => {
            await fetch("/api/admin/logout", { method: "POST" });
            window.location.reload();
          }}
        >
          Log out
        </button>
      </div>
    </div>
  );
}
