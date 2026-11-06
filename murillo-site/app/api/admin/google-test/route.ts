import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { fetchGoogle } from "@/lib/reviews";
import { getContentFresh } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Not logged in" }, { status: 401 });
  const c = await getContentFresh();
  const g = await fetchGoogle(c.reviews.placeId, `${c.business.name} ${c.business.city} ${c.business.state}`);
  return NextResponse.json({ ok: !g.error, ...g });
}
