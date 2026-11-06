import { NextResponse } from "next/server";
import { checkPassword, makeSessionToken, cookieOptions, COOKIE, passwordConfigured } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  if (!passwordConfigured()) {
    return NextResponse.json({ ok: false, error: "ADMIN_PASSWORD isn't set in Vercel yet. Add it in Vercel → Settings → Environment Variables, then redeploy." }, { status: 500 });
  }
  if (!checkPassword(String(body?.password || ""))) {
    await new Promise((r) => setTimeout(r, 700));
    return NextResponse.json({ ok: false, error: "Wrong password." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, makeSessionToken(), cookieOptions);
  return res;
}
