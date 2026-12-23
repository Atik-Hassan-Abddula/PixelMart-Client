"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/products/product-card";
import { getPublicProducts, type PublicProduct } from "@/lib/public-api";
import { SectionHeading } from "@/components/ui/section-heading";

export function SpecialOffers() {
  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getPublicProducts({ sort: "newest", limit: 24, page: 1 })
      .then((res) => {
        if (cancelled) return;
        const discounted = res.products.filter((p) => typeof p.discountPrice === "number" && p.discountPrice < p.regularPrice);
        setProducts(discounted.slice(0, 3));
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load offers.");
        setLoading(false);
      });
    return () => { cancelled = true; };
  }, [reloadKey]);

  return (
    <section id="special-offers" className="scroll-mt-20">
      <SectionHeading
        eyebrow="Special offers"
        title="Deals on quality digital products"
        description="Real discounted listings from PixelMart creators. Prices and discounts come from live product data."
        actions={<Link href="/products?sort=newest" className="text-sm font-medium text-brand hover:text-brand-hover">Browse all products</Link>}
      />
      <div className="mt-8">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-3 p-5"><Skeleton className="h-4 w-24" /><Skeleton className="h-5 w-full" /><Skeleton className="h-4 w-4/5" /></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load offers</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={() => { setLoading(true); setError(null); setReloadKey((k) => k + 1); }}>Try again</Button>
            </AlertDescription>
          </Alert>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-10 text-center shadow-xs">
            <h3 className="text-base font-semibold text-foreground">No special offers right now</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Discounted products will appear here when sellers add active offers.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </section>
  );
}
