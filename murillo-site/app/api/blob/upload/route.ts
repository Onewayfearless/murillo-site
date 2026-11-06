import { NextResponse } from "next/server";

// Old (unprotected) upload endpoint from the previous site. Turned off on purpose:
// the new admin uploads through /api/admin/upload, which requires the admin password.
export async function POST() {
  return NextResponse.json({ ok: false, error: "Moved" }, { status: 410 });
}
