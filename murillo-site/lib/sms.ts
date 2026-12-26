import type { Booking } from "./types";

/** +1XXXXXXXXXX for US numbers; null if it doesn't look like a phone number. */
export function toE164(raw: string) {
  const d = String(raw || "").replace(/\D/g, "");
  if (d.length === 10) return "+1" + d;
  if (d.length === 11 && d.startsWith("1")) return "+" + d;
  return null;
}

export function prettyDay(day: string) {
  const d = new Date(day + "T12:00:00");
  return isNaN(d.getTime()) ? day : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

/** Sends one text with Twilio. Returns "ok" or an error message (never throws). */
export async function sendSms(to: string, body: string): Promise<string> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER || process.env.TWILIO_PHONE_NUMBER;
  const service = process.env.TWILIO_MESSAGING_SERVICE_SID;
  if (!sid || !token || (!from && !service)) return "Twilio isn't set up (TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER)";
  const num = toE164(to);
  if (!num) return `bad number: ${to}`;
  const form = new URLSearchParams({ To: num, Body: body.slice(0, 1500) });
  if (service) form.set("MessagingServiceSid", service);
  else form.set("From", toE164(from!) || from!);
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
    });
    if (res.ok) return "ok";
    const data = await res.json().catch(() => ({}));
    return `Twilio ${res.status}: ${data.message || "error"}`;
  } catch (e) {
    return String(e);
  }
}

export function ownerAlertText(b: Booking, siteUrl: string) {
  const lines = [
    "🔨 NEW ESTIMATE BOOKED",
    `${b.name} · ${b.phone}`,
    [b.address, b.city].filter(Boolean).join(", "),
    `${prettyDay(b.day)} · ${b.window}`,
    b.services.length ? `Job: ${b.services.join(", ")}` : "",
    b.details ? `Notes: ${b.details.slice(0, 300)}${b.details.length > 300 ? "…" : ""}` : "",
    b.photos.length ? `${b.photos.length} photo${b.photos.length > 1 ? "s" : ""} attached` : "",
    b.address ? `Map: https://maps.google.com/?q=${encodeURIComponent(`${b.address}, ${b.city}`)}` : "",
    `Details: ${siteUrl}/admin`,
  ];
  return lines.filter(Boolean).join("\n");
}

export function fillTemplate(t: string, b: Booking) {
  const first = b.name.split(/\s+/)[0] || b.name;
  return t
    .replace(/\{name\}/g, first)
    .replace(/\{day\}/g, prettyDay(b.day))
    .replace(/\{time\}/g, b.window);
}
