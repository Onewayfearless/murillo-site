import { NextResponse } from "next/server";

// Old (unprotected) save endpoint from the previous site. Turned off on purpose:
// the new admin saves through /api/admin/content, which requires the admin password.
export async function GET() {
  return NextResponse.json({ ok: false, error: "Moved" }, { status: 410 });
}
export async function POST() {
  return NextResponse.json({ ok: false, error: "Moved" }, { status: 410 });
}
