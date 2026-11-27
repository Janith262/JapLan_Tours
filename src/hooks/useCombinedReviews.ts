import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/context/useLanguage";
import { useAdminData, formatReviewLocation, getReviewDate } from "@/hooks/useAdminData";
import { getReviewDisplayImages } from "@/lib/reviewPhotos";
import { fetchGoogleReviews, GOOGLE_PROFILE_SHARE_URL } from "@/lib/googleReviews";

/** One review card on the site, whether it was written on the website or on Google */
export interface DisplayReview {
  key: string;
  source: "website" | "guestbook" | "google";
  name: string;
  rating: number;
  text: string;
  /** "City, Country", "From our guestbook" or "Google review" */
  location: string;
  /** Date shown on the card (null for guestbook letters) */
  date: Date | null;
  /** Used for ordering, newest first */
  sortTime: number;
  images: string[];
  photoUrl: string | null;
  reply: string | null;
}

/** Shared by the review sections and the admin page, so Google is fetched once */
export const useGoogleReviewsQuery = () =>
  useQuery({
    queryKey: ["google-reviews"],
    queryFn: fetchGoogleReviews,
    staleTime: 30 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

/**
 * Approved website reviews and Google reviews in one list, newest first,
 * plus one combined star rating across both.
 */
export const useCombinedReviews = () => {
  const { t } = useLanguage();
  const { reviews: siteReviews, isLoadingReviews } = useAdminData({ loadReviews: true, loadSites: false, loadScheduled: false });
  const google = useGoogleReviewsQuery();

  return useMemo(() => {
    const approved = siteReviews.filter((r) => r.status === "approved");

    const fromSite: DisplayReview[] = approved.map((r) => {
      const created = getReviewDate(r.createdAt);
      return {
        key: r.id,
        source: r.source === "guestbook" ? "guestbook" : "website",
        name: r.name,
        rating: r.rating,
        text: r.comment,
        location: r.source === "guestbook" ? t("testimonials.guestbook") : formatReviewLocation(r),
        // Guestbook letters were typed up later, so their createdAt is not when they were written
        date: r.source === "guestbook" ? null : created,
        sortTime: created?.getTime() ?? 0,
        images: getReviewDisplayImages(r),
        photoUrl: null,
        reply: null,
      };
    });

    const g = google.data?.configured ? google.data : null;

    // Star-only Google reviews count toward the rating but have no text to show
    const fromGoogle: DisplayReview[] = (g?.reviews ?? [])
      .filter((r) => r.comment)
      .map((r) => {
        const date = r.createdAt ? new Date(r.createdAt) : null;
        const valid = date && !isNaN(date.getTime()) ? date : null;
        return {
          key: `google-${r.id}`,
          source: "google",
          name: r.name || t("reviews.google_anonymous"),
          rating: r.rating,
          text: r.comment,
          location: t("reviews.google_review"),
          date: valid,
          sortTime: valid?.getTime() ?? 0,
          images: [],
          photoUrl: r.photoUrl,
          reply: r.reply,
        };
      });

    const reviews = [...fromSite, ...fromGoogle].sort((a, b) => b.sortTime - a.sortTime);

    // Combined rating: every approved website review + every Google review
    const siteSum = approved.reduce((sum, r) => sum + r.rating, 0);
    const googleCount = g ? g.totalReviewCount : 0;
    const googleAverage =
      g?.averageRating ?? (g?.reviews.length ? g.reviews.reduce((s, r) => s + r.rating, 0) / g.reviews.length : 0);
    const totalCount = approved.length + googleCount;
    const averageRating = totalCount ? (siteSum + googleAverage * googleCount) / totalCount : 0;

    return {
      reviews,
      averageRating,
      totalCount,
      websiteCount: approved.length,
      googleCount,
      /** Google's review form when known, otherwise the listing */
      googleReviewUrl: g?.writeReviewUrl ?? g?.profileUrl ?? GOOGLE_PROFILE_SHARE_URL,
      googleProfileUrl: g?.profileUrl ?? GOOGLE_PROFILE_SHARE_URL,
      /** true when googleReviewUrl opens Google's review box directly (not just the listing) */
      googleReviewFormDirect: !!g?.writeReviewUrl,
      // Wait for both sources so the newest-first order doesn't jump around
      isLoading: isLoadingReviews || google.isPending,
    };
  }, [siteReviews, isLoadingReviews, google.data, google.isPending, t]);
};
