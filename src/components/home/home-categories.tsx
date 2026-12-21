"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Layers, Palette, PenTool, Code2, BookOpen, Image as ImageIcon, Shapes, type LucideIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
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
          <Card key={i} className="border-border/80 bg-background p-6 shadow-xs">
            <Skeleton className="h-11 w-11 rounded-lg" />
            <Skeleton className="mt-5 h-5 w-40" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
          </Card>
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
            className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
          >
            <Card className="flex min-h-[176px] h-full flex-col border-border/80 bg-background p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/20 hover:shadow-sm">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-brand">
                {category.name}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Explore {category.name.toLowerCase()} from verified PixelMart creators.
              </p>
              <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-brand">
                Browse category
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
