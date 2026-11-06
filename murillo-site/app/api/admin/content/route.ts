import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getContentFresh, saveContent } from "@/lib/store";
import { withDefaults } from "@/lib/defaults";
import type { Content } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Not logged in" }, { status: 401 });
  return NextResponse.json({ ok: true, content: await getContentFresh() });
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Not logged in" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { content?: Content } | null;
  if (!body?.content || !Array.isArray(body.content.photos)) {
    return NextResponse.json({ ok: false, error: "Missing content" }, { status: 400 });
  }
  try {
    const saved = await saveContent(withDefaults(body.content));
    return NextResponse.json({ ok: true, updatedAt: saved.updatedAt });
  } catch (e) {
    console.error("save content failed", e);
    return NextResponse.json({ ok: false, error: "Save failed. Check BLOB_READ_WRITE_TOKEN." }, { status: 500 });
  }
}
