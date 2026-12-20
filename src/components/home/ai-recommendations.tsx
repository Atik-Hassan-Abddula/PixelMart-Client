"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, Search, Sparkles } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, formatPrice, getAiRecommendations, type AiRecommendation } from "@/lib/public-api";

const EXAMPLES = [
  "I need a modern portfolio template for my business.",
  "Looking for social media templates for Instagram",
  "I want a clean resume template",
];

type Props = {
  title?: string;
  description?: string;
  compact?: boolean;
};

export function AiRecommendations({
  title = "AI Picks For You",
  description = "Tell us what you're looking for, and let AI help you discover the right digital products.",
  compact = false,
}: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AiRecommendation[] | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState("");

  async function runSearch(nextQuery?: string) {
    const q = (nextQuery ?? query).trim();
    setQuery(nextQuery ?? query);
    if (q.length < 3) {
      setError("Please enter at least 3 characters so AI can understand what you need.");
      return;
    }
    if (q.length > 300) {
      setError("Please keep your request under 300 characters.");
      return;
    }
    if (loading) return;

    setLoading(true);
    setError(null);
    setNote(null);
    setLastQuery(q);
    try {
      const data = await getAiRecommendations(q, 4);
      setResults(data.recommendations ?? []);
      setNote(data.note ?? null);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : "Could not get recommendations right now.";
      setError(msg);
      setResults(null);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void runSearch();
  }

  return (
    <div className={compact ? "" : ""}>
      <div className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-brand shadow-xs">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          AI-powered discovery
        </div>
        <h2 className={`mt-4 font-semibold tracking-tight text-foreground ${compact ? "text-2xl sm:text-3xl" : "text-2xl sm:text-3xl lg:text-4xl"}`}>
          {title}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
          {description}
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-3xl rounded-xl border border-border bg-surface p-4 shadow-xs sm:p-5">
        <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" aria-hidden="true" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="I need a modern portfolio template for my business."
              className="h-11 pl-10"
              aria-label="Describe what you're looking for"
              maxLength={300}
              disabled={loading}
            />
          </div>
          <Button type="submit" className="h-11 sm:min-w-[170px]" disabled={loading}>
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Searching...</> : "Find My Products"}
          </Button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-2">
          <span>Try:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="rounded-full border border-border bg-background px-2.5 py-1 text-muted hover:text-foreground"
              onClick={() => { setQuery(ex); void runSearch(ex); }}
              disabled={loading}
            >
              {ex.length > 42 ? ex.slice(0, 42) + "…" : ex}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface">
                <div className="space-y-3 p-5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <Alert variant="destructive" className="mx-auto max-w-3xl">
            <AlertTitle>Could not get recommendations</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={() => void runSearch(lastQuery || query)} disabled={loading || (lastQuery || query).trim().length < 3}>
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : results && results.length === 0 ? (
          <div className="mx-auto max-w-3xl rounded-xl border border-dashed border-border-strong bg-surface px-6 py-10 text-center">
            <p className="text-sm font-medium text-foreground">No matching products found</p>
            <p className="mt-2 text-sm text-muted">{note || "Try a different description or browse all products."}</p>
            <div className="mt-4">
              <Link href="/products" className="text-sm font-medium text-brand hover:text-brand-hover">Browse all products</Link>
            </div>
          </div>
        ) : results && results.length > 0 ? (
          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-muted">Recommended for: <span className="font-medium text-foreground">“{lastQuery}”</span></p>
              <p className="text-xs text-muted-2">Results are based on approved marketplace products.</p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {results.map((rec) => (
                <article key={rec.productId} className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm">
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <span className="inline-flex max-w-[70%] truncate rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-muted">
                        {rec.product.categoryName ?? "Digital product"}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-[11px] font-medium text-brand">
                        <Sparkles className="h-3 w-3" aria-hidden="true" /> AI pick
                      </span>
                    </div>
                    <h3 className="line-clamp-2 text-base font-semibold tracking-tight text-foreground">{rec.product.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{rec.product.shortDescription}</p>
                    <div className="mt-4 rounded-lg bg-surface-muted/70 p-3">
                      <p className="text-xs font-medium text-foreground">Why this matches</p>
                      <p className="mt-1 text-xs leading-5 text-muted">{rec.reason}</p>
                    </div>
                    <div className="mt-4 flex items-end justify-between gap-3">
                      <p className="text-base font-semibold text-foreground">{formatPrice(rec.product.price)}</p>
                    </div>
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                      <span className="text-xs text-muted-2">Approved listing</span>
                      <Link href={`/products/${rec.product.id}`} className="shrink-0 text-sm font-medium text-brand transition-colors hover:text-brand-hover" aria-label={`View details for ${rec.product.name}`}>
                        View details
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl rounded-xl border border-border bg-background px-6 py-8 text-center">
            <p className="text-sm text-muted">Describe what you need and AI will suggest matching products from PixelMart&apos;s approved catalog.</p>
          </div>
        )}
      </div>
    </div>
  );
}
