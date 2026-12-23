"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

const FILE_TYPE_OPTIONS = [
  { value: "", label: "All file types" },
  { value: "pdf", label: "PDF" },
  { value: "zip", label: "ZIP" },
  { value: "epub", label: "EPUB" },
  { value: "psd", label: "PSD" },
] as const;

const RATING_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "4", label: "4+ stars" },
  { value: "3", label: "3+ stars" },
  { value: "2", label: "2+ stars" },
  { value: "1", label: "1+ star" },
] as const;

function parseSort(v: string | null): SortValue {
  if (v === "best_selling" || v === "price_asc" || v === "price_desc" || v === "newest") return v;
  return "newest";
}

function parsePositiveNumber(v: string | null): string {
  if (!v) return "";
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) return "";
  return v;
}

function parseRating(v: string | null): string {
  if (v === "1" || v === "2" || v === "3" || v === "4" || v === "5") return v;
  return "";
}

function parseFileType(v: string | null): string {
  if (v === "pdf" || v === "zip" || v === "epub" || v === "psd") return v;
  // Backward-compatible aliases that may appear in URLs.
  const lower = (v ?? "").toLowerCase();
  if (lower === "application/pdf") return "pdf";
  if (lower === "application/zip" || lower === "application/x-zip-compressed") return "zip";
  if (lower === "application/epub+zip") return "epub";
  if (lower === "image/vnd.adobe.photoshop" || lower === "application/x-photoshop") return "psd";
  return "";
}

export function ProductsExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestRef = useRef(0);

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPrice = parsePositiveNumber(searchParams.get("minPrice"));
  const maxPrice = parsePositiveNumber(searchParams.get("maxPrice"));
  const minRating = parseRating(searchParams.get("minRating"));
  const fileType = parseFileType(searchParams.get("fileType"));
  const sort = parseSort(searchParams.get("sort"));
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [data, setData] = useState<PaginatedProducts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAi, setShowAi] = useState(false);

  /* eslint-disable react-hooks/set-state-in-effect -- sync controlled inputs when URL params change */
  useEffect(() => { setSearchInput(search); }, [search]);
  useEffect(() => { setMinPriceInput(minPrice); }, [minPrice]);
  useEffect(() => { setMaxPriceInput(maxPrice); }, [maxPrice]);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    getPublicCategories().then(setCategories).catch(() => {
      // categories filter is optional; keep page usable
    });
  }, []);

  const queryKey = useMemo(() => JSON.stringify({ search, category, minPrice, maxPrice, minRating, fileType, sort, page }), [search, category, minPrice, maxPrice, minRating, fileType, sort, page]);

  useEffect(() => {
    let cancelled = false;
    const reqId = ++requestRef.current;
    void (async () => {
      await Promise.resolve(); // defer state updates out of effect body to avoid synchronous setState-in-effect lint
      if (cancelled || reqId !== requestRef.current) return;
      setLoading(true);
      setError(null);
      try {
        const res = await getPublicProducts({
          search: search || undefined,
          category: category || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          minRating: minRating ? Number(minRating) : undefined,
          fileType: fileType || undefined,
          sort,
          page,
          limit: 12,
        });
        if (cancelled || reqId !== requestRef.current) return;
        setData(res);
        setError(null);
      } catch (e: unknown) {
        if (cancelled || reqId !== requestRef.current) return;
        setError(e instanceof Error ? e.message : "Failed to load products.");
        setData(null);
      } finally {
        if (!cancelled && reqId === requestRef.current) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [queryKey, search, category, minPrice, maxPrice, minRating, fileType, sort, page]);

  const load = () => {
    const reqId = ++requestRef.current;
    setLoading(true);
    setError(null);
    void (async () => {
      try {
        const res = await getPublicProducts({
          search: search || undefined,
          category: category || undefined,
          minPrice: minPrice ? Number(minPrice) : undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          minRating: minRating ? Number(minRating) : undefined,
          fileType: fileType || undefined,
          sort,
          page,
          limit: 12,
        });
        if (reqId !== requestRef.current) return;
        setData(res);
      } catch (e) {
        if (reqId !== requestRef.current) return;
        setError(e instanceof Error ? e.message : "Failed to load products.");
        setData(null);
      } finally {
        if (reqId === requestRef.current) setLoading(false);
      }
    })();
  };

  const updateParams = (updates: Record<string, string | null>, options?: { keepPage?: boolean }) => {
    const sp = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") sp.delete(k);
      else sp.set(k, v);
    }
    // reset page when filters change unless page explicitly set
    if (!options?.keepPage && !("page" in updates)) sp.delete("page");
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const onSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const min = minPriceInput.trim();
    const max = maxPriceInput.trim();
    const minNum = min === "" ? undefined : Number(min);
    const maxNum = max === "" ? undefined : Number(max);
    if (min !== "" && (!Number.isFinite(minNum) || (minNum as number) < 0)) { setError("Minimum price must be a non-negative number."); return; }
    if (max !== "" && (!Number.isFinite(maxNum) || (maxNum as number) < 0)) { setError("Maximum price must be a non-negative number."); return; }
    if (minNum !== undefined && maxNum !== undefined && minNum > maxNum) { setError("Minimum price cannot be greater than maximum price."); return; }
    setError(null);
    updateParams({
      search: searchInput.trim() || null,
      minPrice: min || null,
      maxPrice: max || null,
    });
  };

  const selectedCategoryName = useMemo(
    () => categories.find((c) => c.id === category)?.name ?? null,
    [categories, category],
  );

  const hasFilters = Boolean(search || category || minPrice || maxPrice || minRating || fileType || sort !== "newest");

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Explore marketplace</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Discover digital products
        </h1>
        <p className="mt-3 text-base leading-7 text-muted">
          Browse approved products from PixelMart creators. Search, filter, and sort using real catalog data.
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
        <div className="mt-6 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-6">
          <AiRecommendations
            title="Find Products with AI"
            description="Describe what you need in plain language. AI will suggest matching products from PixelMart's approved catalog."
            compact
          />
        </div>
      ) : null}

      <div className="mt-8 rounded-2xl border border-border bg-surface p-4 shadow-xs sm:p-5">
        <form onSubmit={onSearchSubmit} className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row">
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
            <Button type="submit" className="h-11">Search</Button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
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

            <Input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              placeholder="Min price"
              className="h-11"
              aria-label="Minimum price"
            />
            <Input
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              placeholder="Max price"
              className="h-11"
              aria-label="Maximum price"
            />

            <select
              value={minRating}
              onChange={(e) => updateParams({ minRating: e.target.value || null })}
              className="h-11 rounded-md border border-input bg-surface px-3 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="Minimum rating"
            >
              {RATING_OPTIONS.map((opt) => (
                <option key={opt.value || "any"} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <select
              value={fileType}
              onChange={(e) => updateParams({ fileType: e.target.value || null })}
              className="h-11 rounded-md border border-input bg-surface px-3 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="File type"
            >
              {FILE_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value || "all"} value={opt.value}>{opt.label}</option>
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
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="outline" size="sm">Apply price filters</Button>
            {hasFilters ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => router.push(pathname)}>
                Clear all filters
              </Button>
            ) : null}
          </div>
        </form>

        {hasFilters ? (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4 text-sm">
            <span className="inline-flex items-center gap-1 text-muted-2"><SlidersHorizontal className="h-4 w-4" aria-hidden="true" />Active filters:</span>
            {search ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Search: &quot;{search}&quot;</span> : null}
            {category ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Category: {selectedCategoryName ?? "Selected"}</span> : null}
            {minPrice ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Min: ${minPrice}</span> : null}
            {maxPrice ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Max: ${maxPrice}</span> : null}
            {minRating ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">Rating: {minRating}+ stars</span> : null}
            {fileType ? <span className="rounded-full bg-surface-muted px-2.5 py-1 text-foreground">File: {FILE_TYPE_OPTIONS.find((o) => o.value === fileType)?.label ?? fileType.toUpperCase()}</span> : null}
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
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-border bg-surface">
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
              {hasFilters
                ? "No approved products match the selected search and filters. Try adjusting or clearing filters."
                : "No approved products are available yet. Please check back soon."}
            </p>
            {hasFilters ? (
              <Button variant="outline" className="mt-5" onClick={() => router.push(pathname)}>Clear filters</Button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <p className="text-sm text-muted">
                Showing <span className="font-medium text-foreground">{data.products.length}</span> of{" "}
                <span className="font-medium text-foreground">{data.total}</span> products
              </p>
              <p className="text-sm text-muted-2">Page {data.currentPage} of {Math.max(data.totalPages, 1)}</p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.products.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>

            {data.totalPages > 1 ? (
              <div className="mt-10 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  disabled={data.currentPage <= 1}
                  onClick={() => updateParams({ page: String(data.currentPage - 1) }, { keepPage: true })}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted">
                  Page {data.currentPage} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={data.currentPage >= data.totalPages}
                  onClick={() => updateParams({ page: String(data.currentPage + 1) }, { keepPage: true })}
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


