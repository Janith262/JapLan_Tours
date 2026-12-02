/**
 * GET /api/google-reviews  (Vercel serverless function)
 *
 * Reads the reviews on JapLan Tours' Google Business Profile and returns them
 * as JSON for the website. Vercel's CDN keeps the answer for 6 hours, so Google
 * is asked only a few times a day and new Google reviews appear on the site
 * automatically.
 *
 * Needs these environment variables (see docs/google-reviews-setup.md):
 *   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN,
 *   GOOGLE_ACCOUNT_ID, GOOGLE_LOCATION_ID
 * Without them it answers { configured: false, reviews: [] } and the site
 * simply shows its own reviews.
 */
// ".js" is required by Vercel's Node ESM type-check; TypeScript maps it to googleReviews.ts
import type { GoogleReview, GoogleReviewsResponse } from "../src/lib/googleReviews.js";

const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };
const MAX_PAGES = 20; // 50 reviews per page

const CACHE_OK = "public, max-age=0, s-maxage=21600, stale-while-revalidate=86400"; // 6 h
const CACHE_NOT_CONFIGURED = "public, max-age=0, s-maxage=300";

class GoogleError extends Error {
  constructor(public code: string, detail: string) {
    super(`${code}: ${detail}`);
  }
}

interface ApiReview {
  reviewId?: string;
  name?: string;
  reviewer?: { displayName?: string; profilePhotoUrl?: string; isAnonymous?: boolean };
  starRating?: string;
  comment?: string;
  createTime?: string;
  reviewReply?: { comment?: string };
}

interface ApiReviewPage {
  reviews?: ApiReview[];
  averageRating?: number;
  totalReviewCount?: number;
  nextPageToken?: string;
}

/**
 * Google adds its own translation to some reviews, e.g.
 * "(Translated by Google) Great tour…\n\n(Original)\n最高のツアー…".
 * Keep only what the reviewer actually wrote.
 */
export const originalText = (raw: string | undefined): string => {
  const text = (raw ?? "").trim();
  const ORIGINAL = "(Original)";
  const TRANSLATED = "(Translated by Google)";
  const originalAt = text.indexOf(ORIGINAL);
  if (text.startsWith(TRANSLATED) && originalAt !== -1) {
    return text.slice(originalAt + ORIGINAL.length).trim();
  }
  const translatedAt = text.indexOf(TRANSLATED);
  if (translatedAt > 0) return text.slice(0, translatedAt).trim();
  return text;
};

/** Accepts "123" or "accounts/123" (and the same for locations) */
const bareId = (value: string) => value.trim().split("/").pop() ?? "";

const getAccessToken = async (clientId: string, clientSecret: string, refreshToken: string) => {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new GoogleError("auth_failed", `${res.status} ${await res.text()}`);
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) throw new GoogleError("auth_failed", "no access_token in response");
  return data.access_token;
};

const toReview = (r: ApiReview): GoogleReview | null => {
  const rating = STARS[r.starRating ?? ""];
  if (!rating) return null;
  const anonymous = r.reviewer?.isAnonymous ?? false;
  return {
    id: r.reviewId ?? r.name ?? "",
    name: anonymous ? "" : (r.reviewer?.displayName ?? "").trim(),
    photoUrl: anonymous ? null : (r.reviewer?.profilePhotoUrl ?? null),
    rating,
    comment: originalText(r.comment),
    createdAt: r.createTime ?? "",
    reply: originalText(r.reviewReply?.comment) || null,
  };
};

export const loadGoogleReviews = async (env: Record<string, string | undefined>): Promise<GoogleReviewsResponse> => {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN, GOOGLE_ACCOUNT_ID, GOOGLE_LOCATION_ID } = env;
  const empty: GoogleReviewsResponse = {
    configured: false,
    reviews: [],
    averageRating: null,
    totalReviewCount: 0,
    profileUrl: null,
    writeReviewUrl: null,
  };
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN || !GOOGLE_ACCOUNT_ID || !GOOGLE_LOCATION_ID) {
    return empty;
  }

  const token = await getAccessToken(GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN);
  const headers = { Authorization: `Bearer ${token}` };
  const accountId = bareId(GOOGLE_ACCOUNT_ID);
  const locationId = bareId(GOOGLE_LOCATION_ID);

  // All reviews, newest first, page by page
  const reviews: GoogleReview[] = [];
  let averageRating: number | null = null;
  let totalReviewCount = 0;
  let pageToken: string | undefined;
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL(`https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews`);
    url.searchParams.set("pageSize", "50");
    url.searchParams.set("orderBy", "updateTime desc");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await fetch(url, { headers });
    if (!res.ok) throw new GoogleError(`reviews_${res.status}`, await res.text());
    const data = (await res.json()) as ApiReviewPage;

    if (page === 0) {
      averageRating = typeof data.averageRating === "number" ? data.averageRating : null;
      totalReviewCount = data.totalReviewCount ?? 0;
    }
    for (const r of data.reviews ?? []) {
      const review = toReview(r);
      if (review) reviews.push(review);
    }
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }

  // Links to the listing and to Google's review form (optional: ignore failures)
  let profileUrl: string | null = null;
  let writeReviewUrl: string | null = null;
  try {
    const res = await fetch(
      `https://mybusinessbusinessinformation.googleapis.com/v1/locations/${locationId}?readMask=metadata`,
      { headers },
    );
    if (res.ok) {
      const data = (await res.json()) as { metadata?: { mapsUri?: string; newReviewUri?: string } };
      profileUrl = data.metadata?.mapsUri ?? null;
      writeReviewUrl = data.metadata?.newReviewUri ?? null;
    }
  } catch {
    // The reviews still work without these links
  }

  return {
    configured: true,
    reviews,
    averageRating,
    totalReviewCount: Math.max(totalReviewCount, reviews.length),
    profileUrl,
    writeReviewUrl,
  };
};

const json = (body: GoogleReviewsResponse, status: number, cacheControl: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cacheControl },
  });

export async function GET(): Promise<Response> {
  try {
    const data = await loadGoogleReviews(process.env);
    return json(data, 200, data.configured ? CACHE_OK : CACHE_NOT_CONFIGURED);
  } catch (err) {
    // Full details go to the Vercel logs; the public answer only carries a short code
    console.error("[google-reviews]", err);
    const code = err instanceof GoogleError ? err.code : "unexpected";
    return json(
      {
        configured: true,
        reviews: [],
        averageRating: null,
        totalReviewCount: 0,
        profileUrl: null,
        writeReviewUrl: null,
        error: code,
      },
      502,
      "no-store",
    );
  }
}
