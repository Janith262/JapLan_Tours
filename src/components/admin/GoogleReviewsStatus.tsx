import { AlertTriangle, CheckCircle2, ExternalLink, Loader2, PlugZap } from "lucide-react";
import { useGoogleReviewsQuery } from "@/hooks/useCombinedReviews";
import { GoogleIcon } from "@/components/reviews/ReviewParts";

// What each error code from api/google-reviews.ts usually means
const ERROR_HINTS: Record<string, string> = {
  auth_failed:
    "Google rejected the saved sign-in (it may have expired or been revoked). Run scripts/google-auth.mjs again and update GOOGLE_REFRESH_TOKEN in Vercel.",
  reviews_401:
    "Google rejected the saved sign-in. Run scripts/google-auth.mjs again and update GOOGLE_REFRESH_TOKEN in Vercel.",
  reviews_403:
    "Google has not opened the Business Profile API for this project yet, or the Google My Business API is not enabled. Check the access request in Google Cloud.",
  reviews_429:
    "Google's API limit for this project is 0, which usually means the API access request is still waiting for approval.",
  reviews_404:
    "Google could not find that business. Check GOOGLE_ACCOUNT_ID and GOOGLE_LOCATION_ID (the setup script prints both).",
};

/** Shows the admin whether Google reviews are reaching the website */
const GoogleReviewsStatus = () => {
  const { data, isPending, isError } = useGoogleReviewsQuery();

  let icon = <Loader2 size={18} className="animate-spin text-muted-foreground" />;
  let title = "Checking Google reviews…";
  let detail = "";
  let tone = "border-border bg-muted/30";

  if (!isPending && (isError || !data)) {
    icon = <AlertTriangle size={18} className="text-orange-500" />;
    title = "Could not check Google reviews";
    detail = "The /api/google-reviews endpoint did not answer. It runs on Vercel and on `npm run dev`, but not on `vite preview`.";
    tone = "border-orange-500/30 bg-orange-500/5";
  } else if (data && !data.configured) {
    icon = <PlugZap size={18} className="text-muted-foreground" />;
    title = "Google reviews are not connected yet";
    detail =
      "The website shows only its own reviews. Follow docs/google-reviews-setup.md and add the five GOOGLE_* keys in Vercel to show Google Business reviews automatically.";
  } else if (data?.error) {
    icon = <AlertTriangle size={18} className="text-orange-500" />;
    title = `Google reviews are connected, but Google returned an error (${data.error})`;
    detail = ERROR_HINTS[data.error] ?? "Details are in the Vercel function logs for /api/google-reviews.";
    tone = "border-orange-500/30 bg-orange-500/5";
  } else if (data) {
    const shown = data.reviews.filter((r) => r.comment).length;
    icon = <CheckCircle2 size={18} className="text-[#06C755]" />;
    title = `Google reviews connected: ${data.totalReviewCount} review${data.totalReviewCount === 1 ? "" : "s"}${
      data.averageRating ? `, average ${data.averageRating.toFixed(1)}` : ""
    }`;
    detail = `${shown} ${shown === 1 ? "review with text is" : "reviews with text are"} shown on the website next to your own reviews (star-only reviews count toward the rating). They refresh automatically every 6 hours. Manage or reply to them in Google Business Profile.`;
    tone = "border-[#06C755]/30 bg-[#06C755]/5";
  }

  return (
    <div className={`mb-6 flex gap-3 rounded-xl border p-4 ${tone}`}>
      <div className="mt-0.5 flex shrink-0 items-center gap-2">
        <GoogleIcon size={18} />
        {icon}
      </div>
      <div className="min-w-0 space-y-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {detail && <p className="text-xs leading-relaxed text-muted-foreground">{detail}</p>}
        {data?.configured && data.profileUrl && (
          <a
            href={data.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
          >
            Open the Google listing <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );
};

export default GoogleReviewsStatus;
