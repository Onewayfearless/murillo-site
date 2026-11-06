import { NextResponse } from "next/server";
import { put } from "@vercel/blob";

export const runtime = "nodejs";

// Customers can attach photos of their project to a booking.
export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return NextResponse.json({ ok: false, error: "Only images please." }, { status: 400 });
    }
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: "That photo is too big." }, { status: 400 });
    }
    const blob = await put(`booking-photos/${new Date().toISOString().slice(0, 10)}.jpg`, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    });
    return NextResponse.json({ ok: true, url: blob.url });
  } catch (e) {
    console.error("booking photo upload failed", e);
    return NextResponse.json({ ok: false, error: "Upload failed." }, { status: 500 });
  }
}
