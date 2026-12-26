import { put, list, del, type ListBlobResultBlob } from "@vercel/blob";
import { unstable_cache, revalidateTag, revalidatePath } from "next/cache";
import type { Booking, Content, Photo } from "./types";
import { defaultContent, withDefaults, SEED_CATEGORY_BY_URL } from "./defaults";

const CONTENT_PATH = "site/content.json";
const OLD_PATH = "site-data/current.json";
const FALLBACK_STORE = "fdyz15xd7nxq57mk";

/** Public URL of a file in the Blob store, built from the store id inside the token. */
export function blobUrl(pathname: string) {
  const token = process.env.BLOB_READ_WRITE_TOKEN || "";
  const storeId = token.split("_")[3] || FALLBACK_STORE;
  return `https://${storeId.toLowerCase()}.public.blob.vercel-storage.com/${pathname}`;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(`${url}${url.includes("?") ? "&" : "?"}v=${Date.now()}`);
    if (!res.ok) return null;
    const text = await res.text();
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

/** Builds new content from the old site's saved data the first time the new site runs. */
async function migrateFromOldSite(): Promise<Content> {
  const base = defaultContent();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const old = await fetchJson<any>(blobUrl(OLD_PATH));
  if (!old) return base;
  const oldCat: Record<string, string> = {
    "Kitchen Remodel": "kitchens",
    "Bathroom Remodel": "bathrooms",
    "Flooring Project": "flooring",
    "Custom Build": "outdoor",
    "Repair Work": "progress",
    Renovation: "bathrooms",
  };
  const known = new Set(base.photos.map((p) => p.url));
  const portfolio = old.portfolio || old.content?.portfolio || {};
  const extra: Photo[] = [];
  for (const [cat, items] of Object.entries(portfolio)) {
    if (!Array.isArray(items)) continue;
    for (const it of items) {
      const url = it?.url || it?.src;
      if (!url || known.has(url)) continue;
      known.add(url);
      extra.push({
        id: "old" + extra.length + Date.now().toString(36),
        url,
        thumb: url,
        caption: "",
        category: SEED_CATEGORY_BY_URL[url] || oldCat[cat] || "progress",
        featured: false,
        hero: false,
        createdAt: it?.createdAt || new Date().toISOString(),
      });
    }
  }
  base.photos = [...extra, ...base.photos];
  const oldReviews = Array.isArray(old.reviews) ? old.reviews : [];
  for (const r of oldReviews) {
    if (!r?.text || !r?.name) continue;
    if (base.reviews.manual.some((m) => m.name === r.name)) continue;
    base.reviews.manual.push({
      id: "old-" + (r.id || Math.random().toString(36).slice(2)),
      name: String(r.name),
      rating: Number(r.rating) || 5,
      text: String(r.text),
      date: String(r.date || "").slice(0, 10),
      photo: r.photos?.[0]?.url || r.photos?.[0]?.src,
    });
  }
  return base;
}

export async function getContentFresh(): Promise<Content> {
  const saved = await fetchJson<Content>(blobUrl(CONTENT_PATH));
  if (saved) return withDefaults(saved);
  return migrateFromOldSite();
}

export const getContent = unstable_cache(getContentFresh, ["site-content-v1"], {
  tags: ["content"],
  revalidate: 300,
});

/* ---------------- private settings ----------------
 * site/content.json sits at a public, guessable address. Anything personal (who gets
 * booking alerts) goes in its own file with a random address that only the server can look up.
 */
type PrivateSettings = { alertPhones: string[]; notifyEmail: string };
const PRIVATE_PREFIX = "private/settings";

async function getPrivate(): Promise<{ data: PrivateSettings | null; urls: string[] }> {
  const { blobs } = await list({ prefix: PRIVATE_PREFIX, limit: 100 });
  if (!blobs.length) return { data: null, urls: [] };
  const sorted = [...blobs].sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  const data = await fetchJson<PrivateSettings>(sorted[0].url);
  // Never fall back to blanks here: saving the admin afterwards would wipe the real numbers.
  if (!data) throw new Error("Couldn't read the private settings file.");
  return { data, urls: sorted.map((b) => b.url) };
}

/** Content plus the private settings. Server-side use only (admin + booking alerts). */
export async function getFullContent(): Promise<Content> {
  const [c, priv] = await Promise.all([getContentFresh(), getPrivate()]);
  return priv.data ? { ...c, booking: { ...c.booking, ...priv.data } } : c;
}

async function savePrivate(next: PrivateSettings) {
  const { data, urls } = await getPrivate();
  if (data && JSON.stringify(data) === JSON.stringify(next)) return;
  await put(`${PRIVATE_PREFIX}.json`, JSON.stringify(next), {
    access: "public",
    addRandomSuffix: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  if (urls.length) await del(urls);
}

export async function saveContent(content: Content) {
  await savePrivate({ alertPhones: content.booking.alertPhones || [], notifyEmail: content.booking.notifyEmail || "" });
  const data = {
    ...content,
    booking: { ...content.booking, alertPhones: [], notifyEmail: "" }, // kept out of the public file
    updatedAt: new Date().toISOString(),
  };
  await put(CONTENT_PATH, JSON.stringify(data), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  revalidateTag("content", { expire: 0 });
  revalidatePath("/", "layout");
  return data;
}

/* ---------------- bookings ---------------- */

export async function saveNewBooking(b: Booking) {
  const res = await put(`bookings/${b.createdAt.slice(0, 10)}-${b.id}.json`, JSON.stringify(b), {
    access: "public",
    addRandomSuffix: true, // keeps the file address unguessable
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
  return res;
}

export async function listBookings(): Promise<Booking[]> {
  const blobs: ListBlobResultBlob[] = [];
  let cursor: string | undefined;
  do {
    const r = await list({ prefix: "bookings/", limit: 1000, cursor });
    blobs.push(...r.blobs);
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor && blobs.length < 3000);
  blobs.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
  const recent = blobs.slice(0, 300);
  const out = await Promise.all(
    recent.map(async (bl) => {
      const b = await fetchJson<Booking>(bl.url);
      return b ? { ...b, pathname: bl.pathname, url: bl.url } : null;
    })
  );
  return out.filter(Boolean) as Booking[];
}

/** Bookings from the last hour. Used to stop someone from spamming texts through the form. */
export async function recentBookings(): Promise<Booking[]> {
  const hourAgo = Date.now() - 60 * 60 * 1000;
  const days = [...new Set([hourAgo, Date.now()].map((t) => new Date(t).toISOString().slice(0, 10)))];
  const found: ListBlobResultBlob[] = [];
  for (const d of days) found.push(...(await list({ prefix: `bookings/${d}`, limit: 1000 })).blobs);
  const recent = found.filter((b) => new Date(b.uploadedAt).getTime() > hourAgo).slice(0, 25);
  const out = await Promise.all(recent.map((b) => fetchJson<Booking>(b.url)));
  return out.filter(Boolean) as Booking[];
}

export async function updateBooking(pathname: string, b: Booking) {
  if (!pathname.startsWith("bookings/")) throw new Error("bad path");
  const clean = { ...b };
  delete clean.pathname;
  delete clean.url;
  await put(pathname, JSON.stringify(clean), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}

export async function deleteBooking(url: string) {
  if (!url.includes("/bookings/")) throw new Error("bad url");
  await del(url);
}
