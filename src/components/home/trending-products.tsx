"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/products/product-card";
import { getPublicProducts, type PublicProduct } from "@/lib/public-api";
import { SectionHeading } from "@/components/ui/section-heading";

export function TrendingProducts() {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getPublicProducts({ sort: "best_selling", limit: 6, page: 1 })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.products);
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load trending products.");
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
    <section id="trending" className="scroll-mt-20">
      <SectionHeading
        eyebrow="Trending products"
        title="Popular picks from real sales activity"
        description="Ranked by verified paid order sales. Ratings and sales counts come directly from marketplace data."
        actions={<Link href="/products?sort=best_selling" className="text-sm font-medium text-brand hover:text-brand-hover">See best sellers</Link>}
      />
      <div className="mt-10">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-4/5" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load trending products</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
            </AlertDescription>
          </Alert>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center shadow-xs">
            <h3 className="text-base font-semibold text-foreground">No trending products yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Trending rankings will appear as products receive verified purchases.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </section>
  );
}
