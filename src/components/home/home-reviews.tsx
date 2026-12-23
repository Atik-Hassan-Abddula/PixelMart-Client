"use client";

import { useEffect, useState } from "react";
import { Star, Quote } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatDate, getHomepageReviews, type PublicReview } from "@/lib/public-api";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "B";
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i < rating ? "fill-amber-400 text-amber-400" : "fill-transparent text-slate-300"}`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function HomeReviews() {
  const [reviews, setReviews] = useState<PublicReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getHomepageReviews({ page: 1, limit: 4 })
      .then((res) => {
        if (cancelled) return;
        setReviews(res.reviews);
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load reviews.");
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [reloadKey]);

  const load = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  return (
    <section id="reviews" className="scroll-mt-20">
      <SectionHeading
        eyebrow="Customer reviews"
        title="Trusted by real buyers"
        description="Genuine reviews from verified purchases on approved PixelMart products."
      />
      <div className="mt-10">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface p-6">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="mt-4 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-5/6" />
                <Skeleton className="mt-6 h-10 w-40" />
              </div>
            ))}
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load reviews</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
            </AlertDescription>
          </Alert>
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center shadow-xs">
            <h3 className="text-base font-semibold text-foreground">No reviews yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Verified buyer reviews will appear here as customers share feedback on their purchases.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {reviews.map((review) => (
                <article key={review.id} className="flex h-full flex-col rounded-xl border border-border bg-surface p-6 shadow-xs">
                  <div className="flex items-start justify-between gap-4">
                    <Stars rating={review.rating} />
                    <Quote className="h-5 w-5 shrink-0 text-brand/25" aria-hidden="true" />
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-7 text-muted">
                    {review.comment ? `“${review.comment}”` : "Rated this product after a verified purchase."}
                  </p>
                  <div className="mt-6 flex items-center gap-3 border-t border-border pt-4">
                    <Avatar className="h-10 w-10 border border-border">
                      <AvatarFallback className="bg-brand-soft text-brand-ink">{initials(review.reviewer.displayName)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{review.reviewer.displayName}</p>
                      <p className="truncate text-xs text-muted-2">
                        {review.product.name ? `Reviewed ${review.product.name}` : "Verified purchase"}
                        {review.createdAt ? ` · ${formatDate(review.createdAt)}` : ""}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {reviews.length < 4 ? (
              <p className="mt-4 text-sm text-muted-2">Showing {reviews.length} genuine review{reviews.length === 1 ? "" : "s"} available so far.</p>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
