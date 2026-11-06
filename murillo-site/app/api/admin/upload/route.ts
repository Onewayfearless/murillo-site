import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { isAdmin } from "@/lib/auth";

export const runtime = "nodejs";

function clean(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/\.[a-z0-9]+$/, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "photo"
  );
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ ok: false, error: "Not logged in" }, { status: 401 });
  try {
    const form = await req.formData();
    const file = form.get("file");
    const kind = form.get("kind") === "thumb" ? "thumb" : "full";
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return NextResponse.json({ ok: false, error: "Only images can be uploaded." }, { status: 400 });
    }
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const blob = await put(`photos/${kind}/${stamp}-${clean(file.name)}.${ext}`, file, {
      access: "public",
      addRandomSuffix: false,
      contentType: file.type,
    });
    return NextResponse.json({ ok: true, url: blob.url });
  } catch (e) {
    console.error("upload failed", e);
    return NextResponse.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
