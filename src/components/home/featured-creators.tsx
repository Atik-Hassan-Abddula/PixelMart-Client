"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/ui/section-heading";
import { getFeaturedCreators, type PublicCreator } from "@/lib/public-api";

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "C";
}

export function FeaturedCreators() {
  const [creators, setCreators] = useState<PublicCreator[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getFeaturedCreators(4)
      .then((data) => {
        if (cancelled) return;
        setCreators(data);
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load creators.");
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
    <section id="creators" className="scroll-mt-20">
      <SectionHeading
        eyebrow="Featured creators"
        title="Meet the people behind the products"
        description="Active sellers with approved products on PixelMart. Published counts are based on real marketplace listings."
      />
      <div className="mt-10">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface p-6">
                <Skeleton className="h-14 w-14 rounded-full" />
                <Skeleton className="mt-4 h-5 w-32" />
                <Skeleton className="mt-2 h-4 w-24" />
              </div>
            ))}
          </div>
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load creators</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
            </AlertDescription>
          </Alert>
        ) : creators.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center shadow-xs">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-muted">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-foreground">No featured creators yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">Creators will appear here when sellers have approved products in the marketplace.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {creators.map((creator) => (
              <div key={creator.id} className="rounded-xl border border-border bg-surface p-6 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm">
                <Avatar className="h-14 w-14 border border-border">
                  {creator.profileImage ? <AvatarImage src={creator.profileImage} alt={creator.name} /> : null}
                  <AvatarFallback className="bg-brand-soft text-brand-ink">{initials(creator.name)}</AvatarFallback>
                </Avatar>
                <h3 className="mt-4 text-base font-semibold text-foreground">{creator.name}</h3>
                <p className="mt-1 text-sm text-muted">
                  {creator.publishedProductCount} published {creator.publishedProductCount === 1 ? "product" : "products"}
                </p>
                <div className="mt-4 inline-flex items-center rounded-full bg-surface-muted px-2.5 py-1 text-xs font-medium text-muted">
                  Active seller
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
