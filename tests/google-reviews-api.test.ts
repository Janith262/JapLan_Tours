// Tests for api/google-reviews.ts with Google's APIs replaced by a fake fetch.
// (Kept outside api/ because Vercel turns every file in api/ into an endpoint.)
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET, loadGoogleReviews, originalText } from "../api/google-reviews";
import type { GoogleReviewsResponse } from "../src/lib/googleReviews";

const ENV = {
  GOOGLE_CLIENT_ID: "client-id",
  GOOGLE_CLIENT_SECRET: "client-secret",
  GOOGLE_REFRESH_TOKEN: "refresh-token",
  GOOGLE_ACCOUNT_ID: "accounts/111",
  GOOGLE_LOCATION_ID: "222",
};

const PAGE_1 = {
  averageRating: 4.75,
  totalReviewCount: 4,
  nextPageToken: "page-2",
  reviews: [
    {
      reviewId: "r1",
      reviewer: { displayName: "Yuki T.", profilePhotoUrl: "https://lh3.googleusercontent.com/a/yuki" },
      starRating: "FIVE",
      comment: "(Translated by Google) The best trip\n\n(Original)\n最高の旅でした",
      createTime: "2026-11-20T08:00:00Z",
      reviewReply: { comment: "Thank you Yuki-san!" },
    },
    {
      reviewId: "r2",
      reviewer: { displayName: "A Google user", isAnonymous: true },
      starRating: "FOUR",
      comment: "Great driver\n\n(Translated by Google)\n素晴らしいドライバー",
      createTime: "2026-10-01T08:00:00Z",
    },
  ],
};

const PAGE_2 = {
  reviews: [
    { reviewId: "r3", reviewer: { displayName: "Ken" }, starRating: "FIVE", createTime: "2026-09-01T08:00:00Z" },
    { reviewId: "r4", reviewer: { displayName: "Odd" }, starRating: "STAR_RATING_UNSPECIFIED", comment: "?" },
    { reviewId: "r5", reviewer: { displayName: "Mai" }, starRating: "FIVE", comment: "Lovely", createTime: "2026-08-01T08:00:00Z" },
  ],
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

/** Fake Google: token endpoint, two pages of reviews, location metadata */
const fakeGoogle = (overrides: { token?: Response } = {}) => {
  const calls: string[] = [];
  const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push(url.toString());
    if (url.hostname === "oauth2.googleapis.com") {
      if (overrides.token) return overrides.token;
      expect(String(init?.body)).toContain("refresh_token=refresh-token");
      return jsonResponse({ access_token: "access-token" });
    }
    expect((init?.headers as Record<string, string>).Authorization).toBe("Bearer access-token");
    if (url.pathname === "/v4/accounts/111/locations/222/reviews") {
      return jsonResponse(url.searchParams.get("pageToken") === "page-2" ? PAGE_2 : PAGE_1);
    }
    if (url.pathname === "/v1/locations/222") {
      return jsonResponse({
        metadata: { mapsUri: "https://maps.google.com/?cid=1", newReviewUri: "https://search.google.com/local/writereview?placeid=X" },
      });
    }
    return jsonResponse({ error: "unknown url" }, 404);
  });
  vi.stubGlobal("fetch", fetchMock);
  return { fetchMock, calls };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("originalText", () => {
  it("keeps the reviewer's own words when Google added a translation", () => {
    expect(originalText("(Translated by Google) Hello\n\n(Original)\nこんにちは")).toBe("こんにちは");
    expect(originalText("Hello\n\n(Translated by Google)\nこんにちは")).toBe("Hello");
    expect(originalText("  Just text  ")).toBe("Just text");
    expect(originalText(undefined)).toBe("");
  });
});

describe("loadGoogleReviews", () => {
  it("does nothing until all keys are set", async () => {
    const { fetchMock } = fakeGoogle();
    const data = await loadGoogleReviews({ ...ENV, GOOGLE_REFRESH_TOKEN: "" });
    expect(data.configured).toBe(false);
    expect(data.reviews).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reads every page and cleans up each review", async () => {
    const { calls } = fakeGoogle();
    const data = await loadGoogleReviews(ENV);

    expect(calls.filter((c) => c.includes("/reviews"))).toHaveLength(2);
    expect(data.configured).toBe(true);
    expect(data.averageRating).toBe(4.75);
    expect(data.totalReviewCount).toBe(4);
    expect(data.profileUrl).toBe("https://maps.google.com/?cid=1");
    expect(data.writeReviewUrl).toContain("writereview");

    // r4 has no valid star rating, so it is skipped
    expect(data.reviews.map((r) => r.id)).toEqual(["r1", "r2", "r3", "r5"]);
    expect(data.reviews[0]).toEqual({
      id: "r1",
      name: "Yuki T.",
      photoUrl: "https://lh3.googleusercontent.com/a/yuki",
      rating: 5,
      comment: "最高の旅でした",
      createdAt: "2026-11-20T08:00:00Z",
      reply: "Thank you Yuki-san!",
    });
    // Anonymous reviewers get no name or photo
    expect(data.reviews[1]).toMatchObject({ name: "", photoUrl: null, rating: 4, comment: "Great driver", reply: null });
    // Star-only review: kept for the rating, with empty text
    expect(data.reviews[2]).toMatchObject({ id: "r3", comment: "" });
  });
});

describe("GET /api/google-reviews", () => {
  it("is cached for 6 hours by Vercel's CDN when it works", async () => {
    for (const [key, value] of Object.entries(ENV)) vi.stubEnv(key, value);
    fakeGoogle();
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=21600");
    const body = (await res.json()) as GoogleReviewsResponse;
    expect(body.reviews).toHaveLength(4);
  });

  it("answers briefly and without secrets when Google rejects the sign-in", async () => {
    for (const [key, value] of Object.entries(ENV)) vi.stubEnv(key, value);
    fakeGoogle({ token: jsonResponse({ error: "invalid_grant" }, 400) });
    const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await GET();
    const text = await res.text();
    expect(res.status).toBe(502);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(JSON.parse(text)).toMatchObject({ configured: true, reviews: [], error: "auth_failed" });
    expect(text).not.toContain("client-secret");
    expect(text).not.toContain("refresh-token");
    expect(errorLog).toHaveBeenCalled();
  });

  it("reports not configured when the keys are missing", async () => {
    for (const key of Object.keys(ENV)) vi.stubEnv(key, "");
    const res = await GET();
    expect(res.status).toBe(200);
    expect(((await res.json()) as GoogleReviewsResponse).configured).toBe(false);
  });
});
