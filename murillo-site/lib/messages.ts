import type { Booking } from "./types";

/** +1XXXXXXXXXX for US numbers; null if it doesn't look like a phone number. */
export function toE164(raw: string) {
  const d = String(raw || "").replace(/\D/g, "");
  if (d.length === 10) return "+1" + d;
  if (d.length === 11 && d.startsWith("1")) return "+" + d;
  return null;
}

export const last10 = (p: string) => String(p || "").replace(/\D/g, "").slice(-10);
export const prettyPhone = (p: string) => last10(p).replace(/^(\d{3})(\d{3})(\d{4})$/, "$1-$2-$3");

export function prettyDay(day: string) {
  const d = new Date(day + "T12:00:00");
  return isNaN(d.getTime()) ? day : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

/** The "new booking" message for you, your dad or the crew. */
export function ownerAlertText(b: Booking, siteUrl = "") {
  const lines = [
    "🔨 NEW ESTIMATE BOOKED",
    `${b.name} · ${b.phone}`,
    [b.address, b.city].filter(Boolean).join(", "),
    `${prettyDay(b.day)} · ${b.window}`,
    b.services.length ? `Job: ${b.services.join(", ")}` : "",
    b.details ? `Notes: ${b.details.slice(0, 300)}${b.details.length > 300 ? "…" : ""}` : "",
    b.photos.length ? `${b.photos.length} photo${b.photos.length > 1 ? "s" : ""} attached` : "",
    b.address ? `Map: https://maps.google.com/?q=${encodeURIComponent(`${b.address}, ${b.city}`)}` : "",
    siteUrl ? `Details: ${siteUrl}/admin` : "",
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

/** Same thank-you, minus the opt-out line robots need. This one comes from your own phone. */
export const personalThanks = (t: string, b: Booking) => fillTemplate(t, b).replace(/\s*Reply STOP to opt out\.?\s*$/i, "");

/** encodeURIComponent leaves ' ( ) ! * alone, and email apps can break links on them. */
const enc = (t: string) => encodeURIComponent(t).replace(/['()!*]/g, (ch) => "%" + ch.charCodeAt(0).toString(16).toUpperCase());

/** Opens the phone's own texting app with everything already written. Works on iPhone and Android. */
export const smsHref = (to: string, body: string) => `sms:${toE164(to) || ""}?&body=${enc(body)}`;

/** Email apps block sms: links, so emails link to /t, which opens the texting app.
 *  The details ride after the #, which browsers never send to any server. */
export const smsPageUrl = (siteUrl: string, to: string, body: string) =>
  `${siteUrl}/t#to=${encodeURIComponent(toE164(to) || "")}&b=${enc(body)}`;

/** Everyone on the alert list except the business phone itself (you don't need to text yourself). */
export const crewPhones = (alertPhones: string[], businessPhone: string) =>
  [...new Set((alertPhones || []).filter((p) => toE164(p) && last10(p) !== last10(businessPhone)).map(last10))];
