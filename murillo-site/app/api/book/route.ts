import { NextResponse } from "next/server";
import { getContent, getFullContent, recentBookings, saveNewBooking, updateBooking } from "@/lib/store";
import { sendBookingEmail, sendCustomerEmail } from "@/lib/email";
import { sendSms } from "@/lib/sms";
import { crewPhones, fillTemplate, ownerAlertText, personalThanks, smsPageUrl, toE164 } from "@/lib/messages";
import type { Booking } from "@/lib/types";

export const runtime = "nodejs";

const str = (v: unknown, max = 500) => String(v ?? "").trim().slice(0, max);

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  // Spam trap: real people never fill this hidden field.
  if (str(body.website)) return NextResponse.json({ ok: true });

  const name = str(body.name, 100);
  const phone = str(body.phone, 40);
  const day = str(body.day, 10);
  if (!name || phone.replace(/\D/g, "").length < 10 || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return NextResponse.json({ ok: false, error: "Please add your name, a valid phone number and a day." }, { status: 400 });
  }
  const photos = (Array.isArray(body.photos) ? body.photos : [])
    .map((p: unknown) => str(p, 400))
    .filter((p: string) => p.startsWith("https://") && p.includes(".blob.vercel-storage.com/booking-photos/"))
    .slice(0, 8);

  const booking: Booking = {
    id: Math.random().toString(36).slice(2, 10),
    createdAt: new Date().toISOString(),
    status: "new",
    name,
    phone,
    email: str(body.email, 120),
    address: str(body.address, 200),
    city: str(body.city, 80),
    services: (Array.isArray(body.services) ? body.services : []).map((s: unknown) => str(s, 60)).slice(0, 12),
    day,
    window: str(body.window, 60) || "Anytime",
    details: str(body.details, 3000),
    photos,
    notes: "",
  };

  // Look at the last hour first, so the form can't be used to blast out texts on your bill.
  const recent = await recentBookings().catch(() => []);
  const digitsOf = (p: string) => p.replace(/\D/g, "").slice(-10);
  const tooMany = recent.length >= 10;
  const samePerson = recent.some((r) => digitsOf(r.phone) === digitsOf(phone) || (!!booking.email && r.email === booking.email));

  let saved;
  try {
    saved = await saveNewBooking(booking);
  } catch (e) {
    console.error("save booking failed", e);
    return NextResponse.json({ ok: false, error: "Something went wrong. Please call us instead." }, { status: 500 });
  }

  // Notifications: email to you, texts to you + your dad, thank-you text + email to the customer.
  const c = await getFullContent().catch(() => getContent());
  const site = new URL(req.url).origin;
  const phones = c.booking.autoTexts ? (c.booking.alertPhones || []).filter((p) => toE164(p)) : [];
  // Free texts: buttons in your email that open your own texting app with the message written.
  const taps = {
    thanks: smsPageUrl(site, booking.phone, personalThanks(c.booking.customerText, booking)),
    crew: crewPhones(c.booking.alertPhones, c.business.phone).map((p) => ({ phone: p, url: smsPageUrl(site, p, ownerAlertText(booking)) })),
    share: smsPageUrl(site, "", ownerAlertText(booking)),
  };
  const ownerText = ownerAlertText(booking, site);
  const busy = "skipped: 10+ bookings in the last hour (spam protection)";
  const repeat = "skipped: this person already got one in the last hour";
  const jobs: [string, Promise<string>][] = [
    ["email to you", sendBookingEmail(booking, c.booking.notifyEmail || c.business.email, site, taps).then((e) => e || "ok")],
    ...phones.map((p): [string, Promise<string>] => [`text to ${p}`, tooMany ? Promise.resolve(busy) : sendSms(p, ownerText)]),
    ["thank-you text", !c.booking.autoTexts ? Promise.resolve("off") : tooMany || samePerson ? Promise.resolve(tooMany ? busy : repeat) : c.booking.customerText.trim() ? sendSms(booking.phone, fillTemplate(c.booking.customerText, booking)) : Promise.resolve("off")],
    ["thank-you email", tooMany || samePerson ? Promise.resolve(tooMany ? busy : repeat) : c.booking.emailCustomer ? sendCustomerEmail(booking, c.business, site) : Promise.resolve("off")],
  ];
  const results = await Promise.all(jobs.map(([, p]) => p.catch((e) => String(e))));
  booking.alerts = Object.fromEntries(jobs.map(([k], i) => [k, results[i]]));
  for (const [k, v] of Object.entries(booking.alerts)) if (v !== "ok" && v !== "off") console.error(`booking ${k}: ${v}`);
  try {
    await updateBooking(saved.pathname, booking); // remember what got sent (shows in admin)
  } catch {
    /* not important */
  }

  return NextResponse.json({ ok: true });
}
