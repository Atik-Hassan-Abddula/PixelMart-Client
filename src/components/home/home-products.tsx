"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/products/product-card";
import { getPublicProducts, type PublicProduct } from "@/lib/public-api";
import { SectionHeading } from "@/components/ui/section-heading";

function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface">
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function FeaturedAndRecentProducts() {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getPublicProducts({ sort: "newest", limit: 10, page: 1 })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.products);
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load products.");
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [reloadKey]);

  const load = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  const featured = products.slice(0, 6);
  const recent = products.slice(6, 10);

  return (
    <div className="space-y-16 sm:space-y-20">
      <section id="featured" className="scroll-mt-20">
        <SectionHeading
          eyebrow="Featured products"
          title="Fresh digital products from the marketplace"
          description="Real approved listings from PixelMart creators. This section highlights the newest approved products (no manual curation field exists yet)."
          actions={<Link href="/products?sort=newest" className="text-sm font-medium text-brand hover:text-brand-hover">View all products</Link>}
        />
        <div className="mt-10">
          {loading ? <ProductGridSkeleton count={6} /> : error ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load products</AlertTitle>
              <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span>{error}</span>
                <Button variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
              </AlertDescription>
            </Alert>
          ) : featured.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center shadow-xs">
              <h3 className="text-base font-semibold text-foreground">No products to show yet</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Approved product listings will appear here as creators publish to the marketplace.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {!loading && !error && recent.length > 0 ? (
        <section id="recent" className="scroll-mt-20">
          <SectionHeading
            eyebrow="Recently added"
            title="New arrivals"
            description="More recently approved products you may have missed."
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recent.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
