import { NextResponse } from "next/server";
import { getContent, saveNewBooking } from "@/lib/store";
import { sendBookingEmail } from "@/lib/email";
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

  try {
    await saveNewBooking(booking);
  } catch (e) {
    console.error("save booking failed", e);
    return NextResponse.json({ ok: false, error: "Something went wrong. Please call us instead." }, { status: 500 });
  }

  const c = await getContent();
  const err = await sendBookingEmail(booking, c.booking.notifyEmail || c.business.email, new URL(req.url).origin);
  if (err) console.error("booking email failed:", err);

  return NextResponse.json({ ok: true });
}
