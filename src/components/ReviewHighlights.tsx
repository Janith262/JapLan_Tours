import { useState } from "react";
import { motion } from "framer-motion";
import { Star, Quote, ArrowRight, X } from "lucide-react";
import { useLanguage } from "@/context/useLanguage";
import { formatReviewDateTime } from "@/hooks/useAdminData";
import { useCombinedReviews, type DisplayReview } from "@/hooks/useCombinedReviews";
import { GoogleIcon, ReviewerPhoto, ReviewSourceBadge } from "@/components/reviews/ReviewParts";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

// How many reviews this short section shows. Every review is in the full
// "Traveler Stories" section (Testimonials.tsx) further down the page.
const HIGHLIGHT_COUNT = 3;

/** Newest reviews first, but always keep the newest Google review in view */
const pickHighlights = (all: DisplayReview[]) => {
  const top = all.slice(0, HIGHLIGHT_COUNT);
  const google = all.find((r) => r.source === "google");
  if (!google || top.includes(google)) return top;
  return [...top.slice(0, HIGHLIGHT_COUNT - 1), google];
};

const ReviewHighlights = () => {
  const { t, language } = useLanguage();
  // Website reviews and Google reviews together, newest first
  const { reviews, averageRating, totalCount, websiteCount, googleCount, googleProfileUrl, isLoading } = useCombinedReviews();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const highlights = pickHighlights(reviews);

  // No reviews yet: hide the section instead of showing an empty block
  if (!isLoading && reviews.length === 0) return null;

  const showSkeleton = isLoading;

  return (
    <section id="review-highlights" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <p className="text-accent font-medium tracking-[0.2em] uppercase text-sm mb-3">{t("highlights.tagline")}</p>
          <h2 className="font-serif text-4xl md:text-5xl font-bold text-foreground mb-6">
            {t("highlights.title")}
          </h2>

          {!isLoading && totalCount > 0 && (
            <div className="flex flex-col items-center gap-2">
              <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border border-border bg-card/60 px-5 py-2">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < Math.round(averageRating) ? "fill-accent text-accent" : "text-muted-foreground/30"}
                    />
                  ))}
                </div>
                <span className="font-semibold text-foreground">{averageRating.toFixed(1)}</span>
                <span className="text-sm text-muted-foreground">
                  {t("highlights.summary").replace("{count}", String(totalCount))}
                </span>
              </div>
              {/* Where the reviews come from, once Google is connected */}
              {googleCount > 0 && (
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <GoogleIcon size={14} />
                  {t("reviews.breakdown")
                    .replace("{website}", String(websiteCount))
                    .replace("{google}", String(googleCount))}
                </p>
              )}
            </div>
          )}
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {showSkeleton
            ? Array.from({ length: HIGHLIGHT_COUNT }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-border/50 bg-card/60 p-6 lg:p-8 space-y-4 animate-pulse">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="space-y-2">
                    <div className="h-4 w-full rounded bg-muted" />
                    <div className="h-4 w-full rounded bg-muted" />
                    <div className="h-4 w-2/3 rounded bg-muted" />
                  </div>
                  <div className="h-10 w-32 rounded bg-muted" />
                </div>
              ))
            : highlights.map((review, i) => {
                const { date, images } = review;
                return (
                <motion.article
                  key={review.key}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative flex flex-col bg-card/60 backdrop-blur-sm p-6 lg:p-8 rounded-2xl shadow-sm border border-border/50 hover:shadow-md transition-shadow dark:hover:border-accent/40"
                >
                  <Quote size={40} className="absolute top-6 right-6 text-accent/15" aria-hidden="true" />

                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} size={16} className="fill-accent text-accent" />
                    ))}
                  </div>

                  <p className="text-foreground leading-relaxed mb-6 whitespace-pre-line line-clamp-6">
                    {review.text}
                  </p>

                  {images.length > 0 && (
                    <div className="flex gap-2 mb-6">
                      {images.slice(0, 3).map((img, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedImage(img)}
                          className="w-16 h-20 shrink-0 overflow-hidden rounded-lg border border-border hover:opacity-80 transition-opacity focus:outline-none focus:ring-2 focus:ring-accent"
                        >
                          <img src={img} alt="Review photo" className="w-full h-full object-cover" loading="lazy" />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-4 border-t border-border/50 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ReviewerPhoto review={review} />
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground text-sm truncate">{review.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{review.location}</p>
                        {date && (
                          <time dateTime={date.toISOString()} className="block text-[11px] text-muted-foreground/80 mt-0.5">
                            {formatReviewDateTime(date, language)}
                          </time>
                        )}
                      </div>
                    </div>
                    <ReviewSourceBadge review={review} googleUrl={googleProfileUrl} />
                  </div>
                </motion.article>
                );
              })}
        </div>

        <div className="mt-12 flex justify-center">
          <a
            href="#testimonials"
            className="group inline-flex items-center gap-2 h-12 px-8 rounded-xl border border-accent/60 text-foreground font-medium hover:bg-accent hover:text-accent-foreground hover:border-accent transition-all"
          >
            {t("highlights.read_all")}
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        {/* Enlarged photo */}
        <Dialog open={!!selectedImage} onOpenChange={(open) => !open && setSelectedImage(null)}>
          <DialogContent className="max-w-4xl p-0 overflow-hidden border-none bg-transparent shadow-none [&>button]:hidden">
            <DialogTitle className="sr-only">Review photo</DialogTitle>
            <div className="relative">
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                aria-label="Close"
                className="absolute -top-12 right-0 z-50 p-2 text-white hover:text-white/80 transition-colors bg-black/40 rounded-full hover:bg-black/60 focus:outline-none"
              >
                <X size={24} />
              </button>
              {selectedImage && (
                <img src={selectedImage} alt="Enlarged review photo" className="w-full max-h-[85vh] object-contain rounded-lg" />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
};

export default ReviewHighlights;
