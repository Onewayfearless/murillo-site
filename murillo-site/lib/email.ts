import type { Booking } from "./types";

const ENT: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s: string) => String(s || "").replace(/[&<>"']/g, (c) => ENT[c] || c);

function prettyDay(day: string) {
  const d = new Date(day + "T12:00:00");
  return isNaN(d.getTime()) ? day : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

/** Sends Jack an email for every new booking (uses Resend — free). Returns an error string or null. */
export async function sendBookingEmail(b: Booking, to: string, siteUrl: string): Promise<string | null> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "RESEND_API_KEY is not set";
  const from = process.env.EMAIL_FROM || "Murillo Website <onboarding@resend.dev>";
  const phoneDigits = b.phone.replace(/\D/g, "");
  const row = (k: string, v: string) =>
    v ? `<tr><td style="padding:6px 14px 6px 0;color:#777;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;font-weight:600">${v}</td></tr>` : "";
  const photos = b.photos
    .map((p) => `<a href="${esc(p)}"><img src="${esc(p)}" width="140" style="border-radius:8px;margin:0 6px 6px 0"></a>`)
    .join("");
  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#111">
    <div style="background:#111;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0">
      <div style="font-size:12px;letter-spacing:2px;color:#e2622b;font-weight:700">NEW ESTIMATE BOOKING</div>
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
        <a href="tel:${phoneDigits}" style="background:#e2622b;color:#fff;padding:12px 18px;border-radius:999px;text-decoration:none;font-weight:700;margin-right:8px">Call</a>
        <a href="sms:${phoneDigits}" style="background:#111;color:#fff;padding:12px 18px;border-radius:999px;text-decoration:none;font-weight:700;margin-right:8px">Text</a>
        <a href="${esc(siteUrl)}/admin" style="color:#111;font-weight:700">Open admin →</a>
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
