import { NextResponse } from "next/server";

// Old "request visit" link → new booking page.
export async function GET(req: Request) {
  return NextResponse.redirect(new URL("/book", req.url));
}
export async function POST() {
  return NextResponse.json({ ok: false, error: "Use /book" }, { status: 410 });
}
