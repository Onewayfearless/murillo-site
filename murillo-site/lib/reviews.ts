import { unstable_cache } from "next/cache";
import type { Content, Review, ReviewSummary } from "./types";

const KEY = () => process.env.GOOGLE_PLACES_API_KEY || "";

type GoogleData = {
  rating: number | null;
  count: number | null;
  mapsUrl: string | null;
  reviews: Review[];
  placeId: string;
  error?: string;
};

async function findPlaceId(query: string): Promise<string> {
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": KEY(),
      "X-Goog-FieldMask": "places.id,places.displayName",
    },
    body: JSON.stringify({ textQuery: query }),
  });
  if (!res.ok) throw new Error(`Google search failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const id = data?.places?.[0]?.id;
  if (!id) throw new Error("Couldn't find the business on Google. Add the Place ID in admin → Reviews.");
  return id;
}

/** Pulls rating + the latest reviews Google allows (max 5) using the Places API (New). */
export async function fetchGoogle(placeIdIn: string, searchQuery: string): Promise<GoogleData> {
  if (!KEY()) return { rating: null, count: null, mapsUrl: null, reviews: [], placeId: placeIdIn, error: "GOOGLE_PLACES_API_KEY is not set" };
  try {
    const placeId = placeIdIn || (await findPlaceId(searchQuery));
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      headers: {
        "X-Goog-Api-Key": KEY(),
        "X-Goog-FieldMask": "rating,userRatingCount,googleMapsUri,reviews",
      },
    });
    if (!res.ok) throw new Error(`Google details failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
    const d = await res.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reviews: Review[] = (d.reviews || []).map((r: any) => ({
      id: String(r.name || r.publishTime || Math.random()),
      name: r.authorAttribution?.displayName || "Google user",
      rating: Number(r.rating) || 5,
      text: r.originalText?.text || r.text?.text || "",
      when: r.relativePublishTimeDescription || "",
      avatar: r.authorAttribution?.photoUri || undefined,
      link: r.authorAttribution?.uri || d.googleMapsUri || undefined,
      source: "google" as const,
    }));
    return {
      rating: typeof d.rating === "number" ? d.rating : null,
      count: typeof d.userRatingCount === "number" ? d.userRatingCount : null,
      mapsUrl: d.googleMapsUri || null,
      reviews,
      placeId,
    };
  } catch (e) {
    return { rating: null, count: null, mapsUrl: null, reviews: [], placeId: placeIdIn, error: e instanceof Error ? e.message : String(e) };
  }
}

// Cached for 6 hours so the site stays fast and the Google bill stays at $0.
const cachedGoogle = unstable_cache(fetchGoogle, ["google-reviews-v1"], { revalidate: 21600, tags: ["reviews"] });

function relDate(date: string) {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export async function getReviews(c: Content): Promise<ReviewSummary> {
  const manual: Review[] = c.reviews.manual.map((m) => ({
    id: m.id,
    name: m.name,
    rating: m.rating,
    text: m.text,
    when: relDate(m.date),
    avatar: m.photo,
    source: "site",
  }));
  let g: GoogleData | null = null;
  if (c.reviews.showGoogle) {
    g = await cachedGoogle(c.reviews.placeId, `${c.business.name} ${c.business.city} ${c.business.state}`);
  }
  const google = (g?.reviews || []).filter((r) => !c.reviews.hidden.includes(r.id) && r.text);
  const all = [...google, ...manual];
  let rating = g?.rating ?? null;
  let count = g?.count ?? null;
  if (rating == null && manual.length) {
    rating = Math.round((manual.reduce((s, r) => s + r.rating, 0) / manual.length) * 10) / 10;
    count = manual.length;
  }
  return { rating, count, mapsUrl: g?.mapsUrl ?? null, reviews: all, googleError: g?.error };
}
