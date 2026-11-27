// Reviews from JapLan Tours' Google Business Profile.
// The server function in api/google-reviews.ts reads them from Google and
// returns this shape; the website shows them next to its own reviews.

export interface GoogleReview {
  id: string;
  /** Empty when the reviewer posted anonymously */
  name: string;
  photoUrl: string | null;
  rating: number; // 1-5
  /** The reviewer's own words (Google's automatic translation removed). Empty for star-only reviews. */
  comment: string;
  createdAt: string; // ISO date
  /** The owner's public reply on Google, if any */
  reply: string | null;
}

export interface GoogleReviewsResponse {
  /** false until the GOOGLE_* keys are set in Vercel */
  configured: boolean;
  reviews: GoogleReview[];
  /** Google's own average and count. They include star-only reviews. */
  averageRating: number | null;
  totalReviewCount: number;
  /** The listing on Google Maps, and Google's "write a review" link */
  profileUrl: string | null;
  writeReviewUrl: string | null;
  /** Short error code when Google could not be reached (shown in the admin page) */
  error?: string;
}

/** Share link to the Google Business Profile (also used in the footer) */
export const GOOGLE_PROFILE_SHARE_URL = "https://share.google/nzE28lZPjr94guuec";

export const fetchGoogleReviews = async (): Promise<GoogleReviewsResponse> => {
  const res = await fetch("/api/google-reviews");
  const data = (await res.json().catch(() => null)) as GoogleReviewsResponse | null;
  if (!data || !Array.isArray(data.reviews)) {
    throw new Error(`Google reviews unavailable (${res.status})`);
  }
  return data;
};
