"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Layers, Palette, PenTool, Code2, BookOpen, Image as ImageIcon, Shapes, type LucideIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getPublicCategories, type PublicCategory } from "@/lib/public-api";

const iconBySlug: Record<string, LucideIcon> = {
  "ui-kits": Layers,
  "ui-kits-templates": Layers,
  templates: Layers,
  illustrations: PenTool,
  icons: Shapes,
  fonts: Palette,
  typography: Palette,
  photos: ImageIcon,
  media: ImageIcon,
  developer: Code2,
  development: Code2,
  guides: BookOpen,
  learning: BookOpen,
};

function pickIcon(category: PublicCategory): LucideIcon {
  const slug = category.slug.toLowerCase();
  for (const [key, Icon] of Object.entries(iconBySlug)) {
    if (slug.includes(key)) return Icon;
  }
  return Shapes;
}

export function HomeCategories() {
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    void getPublicCategories()
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load categories.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const load = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border bg-background p-6">
            <Skeleton className="h-11 w-11 rounded-lg" />
            <Skeleton className="mt-5 h-5 w-40" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load categories</AlertTitle>
        <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
        <p className="text-base font-semibold text-foreground">No categories available yet</p>
        <p className="mt-2 text-sm text-muted">Categories will appear here once they are added to the marketplace.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => {
        const Icon = pickIcon(category);
        return (
          <Link
            key={category.id}
            href={`/products?category=${encodeURIComponent(category.id)}`}
            className="group rounded-xl border border-border bg-background p-6 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm focus-visible:outline-none"
          >
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-5 text-base font-semibold text-foreground group-hover:text-brand">
              {category.name}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted">
              Explore {category.name.toLowerCase()} from verified PixelMart creators.
            </p>
            <span className="mt-4 inline-flex items-center text-sm font-medium text-brand">
              Browse category
              <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-1 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-5 5 5-5 5" />
              </svg>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
