import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { listBookings, updateBooking, deleteBooking } from "@/lib/store";
import type { Booking } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const deny = () => NextResponse.json({ ok: false, error: "Not logged in" }, { status: 401 });

export async function GET() {
  if (!(await isAdmin())) return deny();
  try {
    return NextResponse.json({ ok: true, bookings: await listBookings() });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ ok: false, error: "Couldn't load bookings." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return deny();
  const body = (await req.json().catch(() => null)) as { booking?: Booking } | null;
  const b = body?.booking;
  if (!b?.pathname) return NextResponse.json({ ok: false, error: "Missing booking" }, { status: 400 });
  await updateBooking(b.pathname, b);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return deny();
  const body = (await req.json().catch(() => null)) as { url?: string } | null;
  if (!body?.url) return NextResponse.json({ ok: false, error: "Missing url" }, { status: 400 });
  await deleteBooking(body.url);
  return NextResponse.json({ ok: true });
}
