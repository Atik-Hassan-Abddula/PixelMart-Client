"use client";

import Link from "next/link";
import { isValidElement, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, GitCompareArrows, Loader2, Package, ShoppingCart, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompare } from "@/components/compare/compare-provider";
import { useCart } from "@/components/cart/cart-provider";
import { MAX_ITEM_QUANTITY } from "@/lib/cart";
import { useAuthSession } from "@/hooks/use-auth-session";
import {
  formatPrice,
  getProductThumbnailUrl,
  getPublicProductById,
  type PublicProductDetail,
} from "@/lib/public-api";
import { cn } from "@/lib/utils";

type LoadedItem =
  | { status: "loading"; productId: string }
  | { status: "ready"; productId: string; product: PublicProductDetail }
  | { status: "unavailable"; productId: string; message: string };

type ComparisonFeature = {
  label: string;
  render: (row: LoadedItem) => ReactNode;
  /** Set to false when values are expected to differ naturally (e.g. free text). */
  highlightDifference?: boolean;
};

function formatFileType(mime: string): string {
  const part = mime.split("/").pop() || mime;
  return part.replace(/[^a-z0-9.+-]/gi, "").toUpperCase() || "FILE";
}

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "Unknown size";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = value >= 10 || unit === 0 ? 0 : 1;
  return `${value.toFixed(digits)} ${units[unit]}`;
}

function ratingText(avg: number | null, count: number) {
  if (avg === null || count === 0) return "No reviews yet";
  return `${avg.toFixed(1)} / 5 (${count} ${count === 1 ? "review" : "reviews"})`;
}

function productLabel(row: LoadedItem): string {
  if (row.status === "ready") return row.product.name;
  if (row.status === "loading") return "Loading product…";
  return "Unavailable product";
}

/** Extracts readable text from a rendered value, used only to detect differences. */
function reactNodeToText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(reactNodeToText).join(" ");
  if (isValidElement(node)) {
    const { children } = node.props as { children?: ReactNode };
    return reactNodeToText(children);
  }
  return "";
}

const COMPARISON_FEATURES: ComparisonFeature[] = [
  {
    label: "Price",
    render: (row) => row.status === "ready" ? (
      <div>
        <p className="font-semibold text-foreground">{formatPrice(row.product.effectivePrice)}</p>
        {typeof row.product.discountPrice === "number" && row.product.discountPrice < row.product.regularPrice ? (
          <p className="mt-1 text-xs text-muted-2"><span className="line-through">{formatPrice(row.product.regularPrice)}</span> <span className="text-brand">Discounted</span></p>
        ) : <p className="mt-1 text-xs text-muted-2">Regular price</p>}
      </div>
    ) : row.status === "loading" ? <Skeleton className="h-4 w-20" /> : <span className="text-muted-2">—</span>,
  },
  {
    label: "Category",
    render: (row) => row.status === "ready" ? (row.product.category?.name ?? "—") : row.status === "loading" ? <Skeleton className="h-4 w-24" /> : <span className="text-muted-2">—</span>,
  },
  {
    label: "File type",
    render: (row) => row.status === "ready" ? <Badge tone="neutral">{formatFileType(row.product.fileType)}</Badge> : row.status === "loading" ? <Skeleton className="h-6 w-16" /> : <span className="text-muted-2">—</span>,
  },
  {
    label: "File size",
    render: (row) => row.status === "ready" ? formatFileSize(row.product.fileSize) : row.status === "loading" ? <Skeleton className="h-4 w-16" /> : <span className="text-muted-2">—</span>,
  },
  {
    label: "Rating",
    render: (row) => row.status === "ready" ? (
      <span className="inline-flex items-center gap-1.5">
        <Star className={cn("h-4 w-4", row.product.averageRating ? "fill-amber-400 text-amber-400" : "text-slate-300")} aria-hidden="true" />
        <span>{ratingText(row.product.averageRating, row.product.reviewCount)}</span>
      </span>
    ) : row.status === "loading" ? <Skeleton className="h-4 w-28" /> : <span className="text-muted-2">—</span>,
  },
  {
    label: "Seller",
    render: (row) => row.status === "ready" ? (row.product.seller?.name ?? "PixelMart seller") : row.status === "loading" ? <Skeleton className="h-4 w-24" /> : <span className="text-muted-2">—</span>,
  },
  {
    label: "Sales",
    render: (row) => row.status === "ready" ? (row.product.salesCount > 0 ? `${row.product.salesCount} sold` : "No sales yet") : row.status === "loading" ? <Skeleton className="h-4 w-16" /> : <span className="text-muted-2">—</span>,
  },
  {
    label: "Description",
    highlightDifference: false,
    render: (row) => row.status === "ready" ? <p className="max-w-xs text-sm leading-6 text-muted">{row.product.shortDescription}</p> : row.status === "loading" ? <Skeleton className="h-10 w-full" /> : <span className="text-muted-2">—</span>,
  },
];

function featureDiffers(rows: LoadedItem[], feature: ComparisonFeature): boolean {
  if (feature.highlightDifference === false) return false;
  const values = rows
    .filter((row) => row.status === "ready")
    .map((row) => reactNodeToText(feature.render(row)).trim().toLowerCase())
    .filter(Boolean);
  return new Set(values).size > 1;
}

const stickyLabelCell =
  "sticky left-0 z-10 w-28 min-w-[7rem] border-r border-border/60 bg-surface px-3 py-4 text-xs font-semibold uppercase tracking-wide text-muted-2 sm:w-36 sm:px-4 md:w-48";

export function ComparePage() {
  const { items, removeItem, clear, isReady } = useCompare();
  const { addItem: addCartItem } = useCart();
  const { user, isAuthenticated, isPending: authPending } = useAuthSession();
  const [loaded, setLoaded] = useState<Record<string, LoadedItem>>({});
  const [reloadKey, setReloadKey] = useState(0);

  const ids = useMemo(() => items.map((i) => i.productId), [items]);

  useEffect(() => {
    let cancelled = false;
    if (!isReady) return;

    async function load() {
      await Promise.all(
        ids.map(async (id) => {
          try {
            const product = await getPublicProductById(id);
            if (cancelled) return;
            setLoaded((prev) => ({ ...prev, [id]: { status: "ready", productId: id, product } }));
          } catch {
            if (cancelled) return;
            setLoaded((prev) => ({
              ...prev,
              [id]: { status: "unavailable", productId: id, message: "This product is unavailable or no longer listed." },
            }));
          }
        })
      );
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [ids, isReady, reloadKey]);

  const rows = ids.map((id) => loaded[id] ?? { status: "loading" as const, productId: id });
  const unavailableCount = rows.filter((r) => r.status === "unavailable").length;

  const handleAddToCart = (product: PublicProductDetail) => {
    const isOwnProduct = Boolean(isAuthenticated && user?.id && product.seller?.id && user.id === product.seller.id);
    const isBlockedRole = user?.role === "ADMIN" || user?.role === "SELLER";
    if (authPending) return;
    if (isBlockedRole) {
      toast.info("Cart purchasing is available for buyer accounts only.");
      return;
    }
    if (isOwnProduct) {
      toast.info("You cannot add your own product to the cart.");
      return;
    }
    const result = addCartItem({
      productId: product.id,
      name: product.name,
      shortDescription: product.shortDescription,
      categoryName: product.category?.name ?? null,
      sellerName: product.seller?.name ?? "PixelMart seller",
      regularPrice: product.regularPrice,
      discountPrice: product.discountPrice,
      effectivePrice: product.effectivePrice,
      thumbnailAvailable: product.thumbnailAvailable,
      fileType: product.fileType,
    });
    if (result.added) toast.success("Added to cart.");
    else if (result.reason === "max_quantity") toast.info(`Maximum quantity reached for this product (${MAX_ITEM_QUANTITY} per checkout).`);
    else toast.error("Could not add this item to cart.");
  };

  const removeUnavailable = () => {
    for (const row of rows) {
      if (row.status === "unavailable") removeItem(row.productId);
    }
    toast.success("Unavailable products removed from compare.");
  };

  const previewGridClass = ids.length >= 3 ? "grid-cols-3" : ids.length === 2 ? "grid-cols-2" : "grid-cols-1";

  return (
    <div className="bg-background">
      <div className="container-shell py-8 sm:py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/products" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to products
            </Link>
            <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-brand">Product comparison</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Compare products</h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              Compare up to 3 products side by side using real product details. {ids.length > 0 ? `${ids.length} selected.` : ""}
            </p>
          </div>
          {ids.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {unavailableCount > 0 ? (
                <Button variant="outline" onClick={removeUnavailable}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove unavailable
                </Button>
              ) : null}
              <Button variant="outline" onClick={() => { clear(); toast.success("Comparison cleared."); }}>
                Clear comparison
              </Button>
            </div>
          ) : null}
        </div>

        {unavailableCount > 0 ? (
          <Alert className="mb-6">
            <AlertTitle>Some products are unavailable</AlertTitle>
            <AlertDescription>
              {unavailableCount} selected product{unavailableCount === 1 ? "" : "s"} could not be loaded. You can remove them and keep comparing available products.
            </AlertDescription>
          </Alert>
        ) : null}

        {!isReady ? (
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full rounded-2xl" />
            ))}
          </div>
        ) : ids.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <GitCompareArrows className="h-7 w-7" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-foreground">No products to compare</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                Add up to 3 products from the marketplace to compare price, category, file type, ratings, and more.
              </p>
              <Button asChild className="mt-6">
                <Link href="/products">Explore Products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Mobile comparison (below md) */}
            <div className="md:hidden">
              <div className={cn("grid gap-2 sm:gap-3", previewGridClass)}>
                {rows.map((row) => (
                  <div
                    key={row.productId}
                    className="flex min-w-0 flex-col rounded-2xl border border-border bg-surface p-1.5 shadow-xs sm:p-3"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-surface-muted sm:aspect-[4/3] sm:rounded-xl">
                      {row.status === "ready" ? (
                        row.product.thumbnailAvailable ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={getProductThumbnailUrl(row.product.id)}
                            alt={`${row.product.name} thumbnail`}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-soft via-surface to-surface-muted text-muted-2">
                            <Package className="h-6 w-6 sm:h-8 sm:w-8" aria-hidden="true" />
                          </div>
                        )
                      ) : row.status === "loading" ? (
                        <Skeleton className="h-full w-full rounded-none" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-2">
                          <Package className="h-6 w-6 sm:h-8 sm:w-8" aria-hidden="true" />
                        </div>
                      )}
                    </div>

                    <div className="mt-1.5 min-w-0 flex-1 sm:mt-2">
                      {row.status === "ready" ? (
                        <>
                          <Link
                            href={`/products/${row.product.id}`}
                            className="line-clamp-2 break-words text-[11px] font-semibold leading-tight text-foreground hover:text-brand sm:text-sm"
                          >
                            {row.product.name}
                          </Link>
                          <p className="mt-1 text-[11px] font-semibold text-foreground sm:text-sm">
                            {formatPrice(row.product.effectivePrice)}
                          </p>
                          {typeof row.product.discountPrice === "number" && row.product.discountPrice < row.product.regularPrice ? (
                            <p className="text-[10px] text-muted-2 sm:text-xs">
                              <span className="line-through">{formatPrice(row.product.regularPrice)}</span>
                            </p>
                          ) : null}
                        </>
                      ) : row.status === "loading" ? (
                        <>
                          <Skeleton className="h-3 w-full" />
                          <Skeleton className="mt-1.5 h-3 w-2/3" />
                        </>
                      ) : (
                        <p className="text-[11px] font-medium text-foreground sm:text-sm">Unavailable</p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => { removeItem(row.productId); toast.success("Removed from compare."); }}
                      aria-label={`Remove ${row.status === "ready" ? row.product.name : "product"} from comparison`}
                      className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1 rounded-md border border-border bg-surface px-1 text-[10px] font-medium text-muted transition-colors hover:border-danger/40 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-9 sm:text-xs"
                    >
                      <X className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">Remove</span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                {COMPARISON_FEATURES.map((feature) => {
                  const differs = featureDiffers(rows, feature);
                  return (
                    <section
                      key={feature.label}
                      aria-label={`${feature.label} comparison`}
                      className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-surface-muted/60 px-3 py-2">
                        <h2 className="text-[11px] font-semibold uppercase tracking-wide text-muted-2">{feature.label}</h2>
                        {differs ? (
                          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand">
                            Differs
                          </span>
                        ) : null}
                      </div>
                      <ul className="divide-y divide-border/60">
                        {rows.map((row) => (
                          <li key={`${feature.label}-${row.productId}`} className="flex items-start gap-3 px-3 py-2.5">
                            <span className="w-[38%] shrink-0 line-clamp-2 break-words text-[11px] font-medium leading-tight text-muted sm:text-xs">
                              {productLabel(row)}
                            </span>
                            <div className="min-w-0 flex-1 text-sm text-foreground">{feature.render(row)}</div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}

                <section aria-label="Product actions" className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
                  <div className="border-b border-border/70 bg-surface-muted/60 px-3 py-2">
                    <h2 className="text-[11px] font-semibold uppercase tracking-wide text-muted-2">Actions</h2>
                  </div>
                  <ul className="divide-y divide-border/60">
                    {rows.map((row) => (
                      <li key={`actions-${row.productId}`} className="px-3 py-3">
                        <p className="mb-2 line-clamp-1 text-[11px] font-medium text-muted sm:text-xs">{productLabel(row)}</p>
                        <div className="grid grid-cols-2 gap-2">
                          {row.status === "ready" ? (
                            <>
                              <Button asChild size="sm" className="w-full px-2 text-xs sm:px-3 sm:text-sm">
                                <Link href={`/products/${row.product.id}`}>View details</Link>
                              </Button>
                              <Button variant="outline" size="sm" className="w-full px-2 text-xs sm:px-3 sm:text-sm" onClick={() => handleAddToCart(row.product)} disabled={authPending}>
                                {authPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShoppingCart className="h-4 w-4" aria-hidden="true" />}
                                Add to cart
                              </Button>
                            </>
                          ) : row.status === "loading" ? (
                            <>
                              <Skeleton className="h-9 w-full" />
                              <Skeleton className="h-9 w-full" />
                            </>
                          ) : (
                            <Button variant="outline" size="sm" className="col-span-2 w-full" onClick={() => setReloadKey((k) => k + 1)}>
                              Retry
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="col-span-2 w-full text-muted hover:text-danger"
                            onClick={() => { removeItem(row.productId); toast.success("Removed from compare."); }}
                          >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Remove
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>

            {/* Desktop / tablet comparison table (md and above) */}
            <div className="hidden md:block">
              <div className="max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-border bg-surface shadow-xs">
                <table className="w-full border-collapse text-left">
                  <caption className="sr-only">Product comparison</caption>
                  <thead>
                    <tr className="border-b border-border bg-surface-muted">
                      <th className="sticky left-0 z-20 w-28 min-w-[7rem] border-r border-border/60 bg-surface-muted px-3 py-4 text-xs font-semibold uppercase tracking-wide text-muted-2 sm:w-36 sm:px-4 md:w-48">Feature</th>
                      {rows.map((row) => (
                        <th key={row.productId} className="min-w-[168px] px-3 py-4 align-top sm:min-w-[220px] sm:px-4 md:min-w-[240px]">
                        {row.status === "ready" ? (
                          <div className="space-y-3">
                            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-muted">
                              {row.product.thumbnailAvailable ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={getProductThumbnailUrl(row.product.id)} alt={`${row.product.name} thumbnail`} className="h-full w-full object-cover" loading="lazy" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-soft via-surface to-surface-muted text-muted-2">
                                  <Package className="h-8 w-8" aria-hidden="true" />
                                </div>
                              )}
                            </div>
                            <div>
                              <Link href={`/products/${row.product.id}`} className="text-sm font-semibold tracking-tight text-foreground hover:text-brand sm:text-base">
                                {row.product.name}
                              </Link>
                              <p className="mt-1 text-xs text-muted-2">{row.product.category?.name ?? "Digital product"}</p>
                            </div>
                          </div>
                        ) : row.status === "loading" ? (
                          <div className="space-y-3">
                            <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                            <Skeleton className="h-5 w-3/4" />
                            <Skeleton className="h-4 w-1/2" />
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-dashed border-border bg-surface-muted/50 text-muted-2">
                              <Package className="h-8 w-8" aria-hidden="true" />
                            </div>
                            <p className="text-sm font-medium text-foreground">Unavailable product</p>
                            <p className="text-xs text-muted-2">This product could not be loaded.</p>
                          </div>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {COMPARISON_FEATURES.map((feature) => (
                    <tr key={feature.label} className="border-b border-border/80 align-top last:border-b-0">
                      <th className={stickyLabelCell}>{feature.label}</th>
                      {rows.map((row) => (
                        <td key={`${feature.label}-${row.productId}`} className="px-3 py-3 text-foreground sm:px-4 sm:py-4">{feature.render(row)}</td>
                      ))}
                    </tr>
                  ))}
                  <tr className="align-top">
                    <th className={stickyLabelCell}>Actions</th>
                    {rows.map((row) => (
                      <td key={`actions-${row.productId}`} className="px-3 py-3 sm:px-4 sm:py-4">
                        <div className="flex flex-col gap-2">
                          {row.status === "ready" ? (
                            <>
                              <Button asChild size="sm" className="w-full">
                                <Link href={`/products/${row.product.id}`}>View details</Link>
                              </Button>
                              <Button variant="outline" size="sm" className="w-full" onClick={() => handleAddToCart(row.product)} disabled={authPending}>
                                {authPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShoppingCart className="h-4 w-4" aria-hidden="true" />}
                                Add to cart
                              </Button>
                            </>
                          ) : row.status === "loading" ? (
                            <Skeleton className="h-9 w-full" />
                          ) : (
                            <Button variant="outline" size="sm" className="w-full" onClick={() => setReloadKey((k) => k + 1)}>
                              Retry
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" className="w-full text-muted hover:text-danger" onClick={() => { removeItem(row.productId); toast.success("Removed from compare."); }}>
                            <X className="h-4 w-4" aria-hidden="true" />
                            Remove
                          </Button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {ids.length > 0 && ids.length < 3 ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/30 px-4 py-3 text-sm text-muted">
            <span>You can compare {3 - ids.length} more product{3 - ids.length === 1 ? "" : "s"}.</span>
            <Link href="/products" className="font-medium text-brand hover:text-brand-hover">Add more products</Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
