"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/products/product-card";
import { AiRecommendations } from "@/components/home/ai-recommendations";
import {
  getPublicCategories,
  getPublicProducts,
  type PaginatedProducts,
  type PublicCategory,
} from "@/lib/public-api";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "best_selling", label: "Best selling" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];

function parseSort(v: string | null): SortValue {
  if (v === "best_selling" || v === "price_asc" || v === "price_desc" || v === "newest") return v;
  return "newest";
}

export function ProductsExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const sort = parseSort(searchParams.get("sort"));
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [data, setData] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAi, setShowAi] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync controlled input when URL search param changes
    setSearchInput(search);
  }, [search]);

  useEffect(() => {
    getPublicCategories().then(setCategories).catch(() => {
      // categories filter is optional; keep page usable
    });
  }, []);

  useEffect(() => {
    let cancelled = false;
    void getPublicProducts({
      search: search || undefined,
      category: category || undefined,
      sort,
      page,
      limit: 12,
    })
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setError(null);
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : "Failed to load products.");
        setData(null);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [search, category, sort, page]);

  const load = () => {
    // trigger refetch by nudging state through URL no-op is not needed; use manual fetch
    setLoading(true);
    setError(null);
    void (async () => {
      try {
        const res = await getPublicProducts({
          search: search || undefined,
          category: category || undefined,
          sort,
          page,
          limit: 12,
        });
        setData(res);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load products.");
        setData(null);
      } finally {
        setLoading(false);
      }
    })();
  };

  const updateParams = (updates: Record<string, string | null>) => {
    const sp = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") sp.delete(k);
      else sp.set(k, v);
    }
    // reset page when filters change unless page explicitly set
    if (!("page" in updates)) sp.delete("page");
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const onSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() || null, page: null });
  };

  const selectedCategoryName = useMemo(
    () => categories.find((c) => c.id === category)?.name ?? null,
    [categories, category],
  );

  const hasFilters = Boolean(search || category || sort !== "newest");

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Explore marketplace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Discover digital products
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Browse approved products from PixelMart creators. Search by name, description, or tags.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="button" variant={showAi ? "default" : "outline"} onClick={() => setShowAi((v) => !v)}>
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          {showAi ? "Hide AI recommendations" : "Ask AI for recommendations"}
        </Button>
        {showAi ? (
          <Button type="button" variant="ghost" onClick={() => setShowAi(false)}>
            Back to normal browsing
          </Button>
        ) : null}
      </div>

      {showAi ? (
        <div className="mt-6 rounded-xl border border-border bg-surface p-4 shadow-xs sm:p-6">
          <AiRecommendations
            title="Find Products with AI"
            description="Describe what you need in plain language. AI will suggest matching products from PixelMart's approved catalog."
            compact
          />
        </div>
      ) : null}

      <div className="mt-8 rounded-xl border border-border bg-surface p-4 shadow-xs sm:p-5">
        <form onSubmit={onSearchSubmit} className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" aria-hidden="true" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by product name, description, or tag..."
              className="h-11 pl-10"
              aria-label="Search products"
            />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={category}
              onChange={(e) => updateParams({ category: e.target.value || null })}
              className="h-11 rounded-md border border-input bg-surface px-3 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="h-11 rounded-md border border-input bg-surface px-3 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Sort products"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <Button type="submit" className="h-11">Search</Button>
          </div>
        </form>

        {hasFilters ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-sm">
            <span className="inline-flex items-center gap-1 text-muted-2"><SlidersHorizontal className="h-4 w-4" aria-hidden="true" />Active filters:</span>
            {search ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Search: “{search}”</span> : null}
            {category ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Category: {selectedCategoryName ?? "Selected"}</span> : null}
            {sort !== "newest" ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Sort: {SORT_OPTIONS.find(s => s.value === sort)?.label}</span> : null}
            <button
              type="button"
              onClick={() => router.push(pathname)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium text-brand hover:bg-brand-soft"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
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
        ) : error ? (
          <Alert variant="destructive">
            <AlertTitle>Could not load products</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={() => void load()}>Try again</Button>
            </AlertDescription>
          </Alert>
        ) : !data || data.products.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center shadow-xs">
            <h2 className="text-lg font-semibold text-foreground">No products found</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
              {search ? `We couldn't find products matching “${search}”. Try a different keyword or clear filters.` : "No approved products are available yet. Please check back soon."}
            </p>
            {hasFilters ? (
              <Button variant="outline" className="mt-5" onClick={() => router.push(pathname)}>Clear filters</Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="text-sm text-muted">
                Showing <span className="font-medium text-foreground">{data.products.length}</span> of{" "}
                <span className="font-medium text-foreground">{data.total}</span> products
              </p>
              <p className="text-sm text-muted-2">Page {data.currentPage} of {Math.max(data.totalPages, 1)}</p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>

            {data.totalPages > 1 ? (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  disabled={data.currentPage <= 1}
                  onClick={() => updateParams({ page: String(data.currentPage - 1) })}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted">
                  Page {data.currentPage} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={data.currentPage >= data.totalPages}
                  onClick={() => updateParams({ page: String(data.currentPage + 1) })}
                >
                  Next
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
