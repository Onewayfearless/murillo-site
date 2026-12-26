import type { Booking } from "./types";
import { prettyDay, prettyPhone } from "./messages";

const ENT: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s: string) => String(s || "").replace(/[&<>"']/g, (c) => ENT[c] || c);

/** Sends Jack an email for every new booking (uses Resend — free). Returns an error string or null. */
export type Taps = { thanks: string; crew: { phone: string; url: string }[]; share: string };

export async function sendBookingEmail(b: Booking, to: string, siteUrl: string, taps: Taps): Promise<string | null> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "RESEND_API_KEY is not set";
  const from = process.env.EMAIL_FROM || "Murillo Website <onboarding@resend.dev>";
  const phoneDigits = b.phone.replace(/\D/g, "");
  const row = (k: string, v: string) =>
    v ? `<tr><td style="padding:6px 14px 6px 0;color:#777;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${v}</td></tr>` : "";
  const btn = (href: string, label: string, gold = false) =>
    `<a href="${esc(href)}" style="display:block;text-align:center;background:${gold ? "#b8924f" : "#111"};color:${gold ? "#111" : "#fff"};padding:14px 18px;border-radius:12px;text-decoration:none;font-weight:700;font-size:16px;margin-bottom:8px">${esc(label)}</a>`;
  const photos = b.photos
    .map((p) => `<a href="${esc(p)}"><img src="${esc(p)}" width="140" style="border-radius:8px;margin:0 6px 6px 0"></a>`)
    .join("");
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#111">
    <div style="background:#111;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0">
      <div style="font-size:12px;letter-spacing:2px;color:#b8924f;font-weight:700">NEW ESTIMATE BOOKING</div>
      <div style="font-size:24px;font-weight:800;margin-top:6px">${esc(b.name)}</div>
      <div style="font-size:16px;margin-top:4px">${esc(prettyDay(b.day))} · ${esc(b.window)}</div>
    </div>
    <div style="border:1px solid #eee;border-top:0;padding:20px 24px;border-radius:0 0 14px 14px">
      <table style="font-size:15px;border-collapse:collapse">
        ${row("Phone", `<a href="tel:${phoneDigits}">${esc(b.phone)}</a>`)}
        ${row("Email", b.email ? `<a href="mailto:${esc(b.email)}">${esc(b.email)}</a>` : "")}
        ${row("Address", `<a href="https://maps.google.com/?q=${encodeURIComponent(b.address + ", " + b.city)}">${esc(b.address)}${b.city ? ", " + esc(b.city) : ""}</a>`)}
        ${row("Project", esc(b.services.join(", ")))}
        ${row("Details", esc(b.details).replace(/\n/g, "<br>"))}
      </table>
      ${photos ? `<div style="margin-top:14px">${photos}</div>` : ""}
      <div style="margin-top:20px">
        ${btn(taps.thanks, "Text them a thank-you", true)}
        ${taps.crew.length ? taps.crew.map((p) => btn(p.url, `Text this job to ${prettyPhone(p.phone)}`)).join("") : btn(taps.share, "Text this job to someone")}
        ${btn(`tel:${phoneDigits}`, "Call them")}
        <div style="margin-top:14px"><a href="${esc(siteUrl)}/admin" style="color:#111;font-weight:700">Open admin →</a></div>
        <p style="color:#888;font-size:12.5px;margin:12px 0 0">The text buttons open your phone's texting app with the message already written. Just press send. Open this on your phone.</p>
      </div>
    </div>
  </div>`;
  const text = `New estimate booking\n\n${b.name}\n${prettyDay(b.day)} · ${b.window}\nPhone: ${b.phone}\nEmail: ${b.email}\nAddress: ${b.address}, ${b.city}\nProject: ${b.services.join(", ")}\n\n${b.details}\n\n${b.photos.join("\n")}`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: b.email || undefined,
        subject: `New booking: ${b.name} — ${prettyDay(b.day)} (${b.window})`,
        html,
        text,
      }),
    });
    if (!res.ok) return `Resend error ${res.status}: ${(await res.text()).slice(0, 300)}`;
    return null;
  } catch (e) {
    return String(e);
  }
}

/** Thank-you email to the customer. Needs EMAIL_FROM on a domain verified in Resend. */
export async function sendCustomerEmail(
  b: Booking,
  biz: { name: string; phone: string; email: string },
  siteUrl: string
): Promise<string> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!b.email) return "no customer email";
  if (!key) return "RESEND_API_KEY is not set";
  if (!from) return "skipped: set EMAIL_FROM after verifying your domain in Resend";
  const digits = biz.phone.replace(/\D/g, "");
  const pretty = digits.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");
  const first = esc(b.name.split(/\s+/)[0] || b.name);
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#111;background:#fff">
    <div style="padding:28px 28px 8px">
      <div style="display:inline-block;width:40px;height:40px;line-height:40px;text-align:center;border-radius:10px;background:#111;color:#b8924f;font:italic 24px Georgia,serif">M</div>
    </div>
    <div style="padding:8px 28px 28px">
      <h1 style="font-size:28px;margin:10px 0 8px;letter-spacing:-.5px">Thanks, ${first}. You're booked.</h1>
      <p style="color:#555;font-size:16px;line-height:1.5;margin:0 0 20px">We got your estimate request and will reach out to confirm the exact time.</p>
      <table style="width:100%;background:#f6f4ef;border-radius:12px;padding:16px;font-size:15px">
        <tr><td style="color:#777;padding:6px 10px">Day</td><td style="font-weight:700;padding:6px 10px">${esc(prettyDayLong(b.day))}</td></tr>
        <tr><td style="color:#777;padding:6px 10px">Time</td><td style="font-weight:700;padding:6px 10px">${esc(b.window)}</td></tr>
        ${b.services.length ? `<tr><td style="color:#777;padding:6px 10px">Project</td><td style="font-weight:700;padding:6px 10px">${esc(b.services.join(", "))}</td></tr>` : ""}
        ${b.address ? `<tr><td style="color:#777;padding:6px 10px">Address</td><td style="font-weight:700;padding:6px 10px">${esc([b.address, b.city].filter(Boolean).join(", "))}</td></tr>` : ""}
      </table>
      <p style="margin:24px 0 0">
        <a href="tel:+1${digits}" style="background:#111;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700">Call ${pretty}</a>
      </p>
      <p style="color:#999;font-size:13px;margin-top:28px">${esc(biz.name)} · <a href="${esc(siteUrl)}" style="color:#999">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a></p>
    </div>
  </div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [b.email],
        reply_to: biz.email,
        subject: `You're booked: estimate on ${prettyDayLong(b.day)}`,
        html,
        text: `Thanks, ${b.name}. You're booked for ${prettyDayLong(b.day)} (${b.window}). We'll reach out to confirm the time. Questions? Call ${pretty}.`,
      }),
    });
    if (!res.ok) return `Resend ${res.status}: ${(await res.text()).slice(0, 200)}`;
    return "ok";
  } catch (e) {
    return String(e);
  }
}

function prettyDayLong(day: string) {
  return prettyDay(day);
}
