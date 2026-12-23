"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Download,
  GitCompareArrows,
  Loader2,
  Package,
  ShieldCheck,
  ShoppingCart,
  Star,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/products/product-card";
import { useAuthSession } from "@/hooks/use-auth-session";
import { useCart } from "@/components/cart/cart-provider";
import { MAX_ITEM_QUANTITY } from "@/lib/cart";
import { useCompare } from "@/components/compare/compare-provider";
import { MAX_COMPARE_ITEMS } from "@/lib/compare";
import {
  ApiError,
  createProductReview,
  formatDate,
  formatPrice,
  getMyReviews,
  getProductPreviewUrl,
  getProductReviews,
  getProductThumbnailUrl,
  getPublicProductById,
  getPublicProducts,
  type PaginatedProductReviews,
  type PublicProduct,
  type PublicProductDetail,
} from "@/lib/public-api";
import { cn } from "@/lib/utils";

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

function Stars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(
            "h-4 w-4",
            n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "fill-transparent text-slate-300",
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="container-shell py-8 sm:py-10">
      <Skeleton className="h-4 w-28" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-10">
        <div className="space-y-4">
          <Skeleton className="aspect-[4/3] w-full rounded-xl" />
          <div className="grid grid-cols-3 gap-3 min-[420px]:grid-cols-4 sm:grid-cols-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-lg" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-12 w-44" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  );
}

function NotFoundState() {
  return (
    <div className="container-shell py-16">
      <div className="mx-auto max-w-lg rounded-xl border border-border bg-surface p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-surface-muted text-muted">
          <Package className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Product not found</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          This product may be unavailable, removed, or the link may be incorrect.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link href="/products">Browse products</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

type GalleryImage = { src: string; alt: string; label: string };

export function ProductDetailView({ productId }: { productId: string }) {
  const { user, isAuthenticated, isPending: authPending } = useAuthSession();
  const { addItem, items: cartItems } = useCart();
  const { has: isCompared, addItem: addCompare, removeItem: removeCompare } = useCompare();

  const [product, setProduct] = useState<PublicProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [selectedImage, setSelectedImage] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  const [reviews, setReviews] = useState<PaginatedProductReviews | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [myReviewForProduct, setMyReviewForProduct] = useState<{ id: string; rating: number; comment: string | null } | null>(null);
  const [eligibleOrderId, setEligibleOrderId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewNotice, setReviewNotice] = useState<string | null>(null);

  const [related, setRelated] = useState<PublicProduct[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void getPublicProductById(productId)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setSelectedImage(0);
        setBrokenImages({});
        setLoading(false);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        if (e instanceof ApiError && e.status === 404) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        setError(e instanceof Error ? e.message : "Failed to load product details.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productId, reloadKey]);

  const loadReviews = async () => {
    setReviewsLoading(true);
    try {
      const data = await getProductReviews(productId, { page: 1, limit: 6 });
      setReviews(data);
    } catch {
      setReviews(null);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await loadReviews();
      if (cancelled) return;
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  useEffect(() => {
    let cancelled = false;
    async function loadEligibility() {
      if (!isAuthenticated || user?.role !== "BUYER") {
        setEligibleOrderId(null);
        setMyReviewForProduct(null);
        return;
      }
      try {
        const [myReviews, ordersRes] = await Promise.all([
          getMyReviews({ page: 1, limit: 50 }).catch(() => null),
          fetch(`${(process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:5000").replace(/\/$/, "")}/api/buyer/orders?page=1&limit=50&paymentStatus=PAID`, {
            credentials: "include",
            headers: { Accept: "application/json" },
            cache: "no-store",
          }).then(async (r) => (r.ok ? r.json() : null)).catch(() => null),
        ]);
        if (cancelled) return;

        const mine = myReviews?.reviews?.find((r) => r.productId === productId) ?? null;
        setMyReviewForProduct(mine ? { id: mine.id, rating: mine.rating, comment: mine.comment ?? null } : null);

        const orders = (ordersRes?.data?.orders ?? []) as Array<{ id: string; paymentStatus: string; items?: Array<{ productId: string }> }>;
        const match = orders.find((o) => o.paymentStatus === "PAID" && (o.items ?? []).some((it) => String(it.productId) === String(productId)));
        setEligibleOrderId(match?.id ?? null);
      } catch {
        if (!cancelled) {
          setEligibleOrderId(null);
        }
      }
    }
    void loadEligibility();
    return () => { cancelled = true; };
  }, [isAuthenticated, user?.role, productId]);

  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    const categoryId = product.category?.id;
    void getPublicProducts({ category: categoryId || undefined, limit: 8, page: 1, sort: "newest" })
      .then((res) => {
        if (cancelled) return;
        const items = res.products.filter((p) => p.id !== product.id).slice(0, 4);
        setRelated(items);
        setRelatedLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setRelated([]);
        setRelatedLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [product]);

  const gallery: GalleryImage[] = useMemo(() => {
    if (!product) return [];
    const items: GalleryImage[] = [];
    if (product.thumbnailAvailable) {
      items.push({
        src: getProductThumbnailUrl(product.id),
        alt: `${product.name} thumbnail`,
        label: "Thumbnail",
      });
    }
    for (let i = 0; i < product.previewImageCount; i += 1) {
      items.push({
        src: getProductPreviewUrl(product.id, i),
        alt: `${product.name} preview image ${i + 1}`,
        label: `Preview ${i + 1}`,
      });
    }
    return items;
  }, [product]);

  const activeImage = gallery[selectedImage] && !brokenImages[selectedImage] ? gallery[selectedImage] : null;

  const cartItem = product ? cartItems.find((i) => i.productId === product.id) : undefined;
  const isInCart = Boolean(cartItem);
  const cartQty = cartItem?.quantity ?? 0;
  const isOwnProduct = Boolean(isAuthenticated && user?.id && product?.seller?.id && user.id === product.seller.id);
  const isBlockedRole = user?.role === "ADMIN" || user?.role === "SELLER";

  const handleToggleCompare = () => {
    if (!product) return;
    if (isCompared(product.id)) {
      removeCompare(product.id);
      toast.success("Removed from compare.");
      return;
    }
    const result = addCompare(product.id);
    if (result.added) toast.success("Added to compare.");
    else if (result.reason === "limit") toast.error(`You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`);
    else toast.error("Could not add this product to compare.");
  };

  const handleAddToCart = () => {
    if (!product) return;

    if (isBlockedRole) {
      toast.info("Cart purchasing is available for buyer accounts only.");
      return;
    }
    if (isOwnProduct) {
      toast.info("You cannot add your own product to the cart.");
      return;
    }

    const result = addItem({
      productId: product.id,
      name: product.name,
      shortDescription: product.shortDescription,
      categoryName: product.category?.name ?? null,
      sellerName: product.seller?.name ?? null,
      regularPrice: product.regularPrice,
      discountPrice: product.discountPrice,
      effectivePrice: product.effectivePrice,
      thumbnailAvailable: product.thumbnailAvailable,
      fileType: product.fileType,
    });

    if (result.added) {
      toast.success(isInCart ? "Cart quantity updated." : "Added to cart.");
      return;
    }
    if (result.reason === "max_quantity") {
      toast.info("Maximum quantity reached for this product (4 per checkout).");
      return;
    }
    toast.error("Your cart is full. Please remove an item before adding another.");
  };

  async function submitReview() {
    if (!product || !eligibleOrderId || reviewSubmitting) return;
    if (reviewRating < 1 || reviewRating > 5) {
      setReviewNotice("Rating must be between 1 and 5.");
      return;
    }
    setReviewSubmitting(true);
    setReviewNotice(null);
    try {
      await createProductReview(product.id, {
        orderId: eligibleOrderId,
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      });
      toast.success("Review submitted.");
      setReviewComment("");
      setReviewNotice("Thank you. Your review was submitted.");
      await loadReviews();
      // refresh eligibility/my review state
      const myReviews = await getMyReviews({ page: 1, limit: 50 }).catch(() => null);
      const mine = myReviews?.reviews?.find((r) => r.productId === product.id) ?? null;
      setMyReviewForProduct(mine ? { id: mine.id, rating: mine.rating, comment: mine.comment ?? null } : null);
    } catch (e: unknown) {
      const msg = e instanceof ApiError ? e.message : "Failed to submit review.";
      setReviewNotice(msg);
      toast.error(msg);
    } finally {
      setReviewSubmitting(false);
    }
  }

  if (loading) return <ProductDetailSkeleton />;

  if (notFound) return <NotFoundState />;

  if (error || !product) {
    return (
      <div className="container-shell py-16">
        <div className="mx-auto max-w-xl">
          <Alert variant="destructive">
            <AlertTitle>Could not load product details</AlertTitle>
            <AlertDescription className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error || "Something went wrong."}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setLoading(true);
                  setError(null);
                  setNotFound(false);
                  setReloadKey((k) => k + 1);
                }}
              >
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  const hasDiscount = typeof product.discountPrice === "number" && product.discountPrice < product.regularPrice;

  return (
    <div className="bg-background">
      <div className="container-shell py-8 sm:py-10">
        <div className="mb-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to products
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Gallery */}
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
              <div className="aspect-[4/3] w-full bg-surface-muted">
                {activeImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeImage.src}
                    alt={activeImage.alt}
                    className="h-full w-full object-cover"
                    onError={() => setBrokenImages((prev) => ({ ...prev, [selectedImage]: true }))}
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (img.naturalWidth <= 2 || img.naturalHeight <= 2) {
                        setBrokenImages((prev) => ({ ...prev, [selectedImage]: true }));
                      }
                    }}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-soft via-surface to-surface-muted">
                    <div className="text-center">
                      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-white/80 text-brand shadow-xs">
                        <Package className="h-7 w-7" aria-hidden="true" />
                      </div>
                      <p className="text-sm font-medium text-muted-2">Preview not available</p>
                    </div>
                  </div>
                )}
              </div>
              {gallery.length > 1 ? (
                <div className="absolute inset-x-0 bottom-4 flex items-center justify-between px-4">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => setSelectedImage((i) => (i - 1 + gallery.length) % gallery.length)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white/90 text-foreground shadow-xs backdrop-blur hover:bg-white"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <span className="rounded-full bg-slate-900/70 px-3 py-1 text-xs font-medium text-white">
                    {selectedImage + 1} / {gallery.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setSelectedImage((i) => (i + 1) % gallery.length)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-white/90 text-foreground shadow-xs backdrop-blur hover:bg-white"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}
            </div>

            {gallery.length > 1 ? (
              <div className="grid grid-cols-3 gap-3 min-[420px]:grid-cols-4 sm:grid-cols-5">
                {gallery.map((img, index) => {
                  const broken = !!brokenImages[index];
                  return (
                    <button
                      key={`${img.src}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      className={cn(
                        "relative overflow-hidden rounded-lg border bg-surface-muted aspect-[4/3]",
                        selectedImage === index ? "border-brand ring-2 ring-brand/20" : "border-border hover:border-border-strong",
                      )}
                      aria-label={`Show ${img.label.toLowerCase()}`}
                      aria-pressed={selectedImage === index}
                    >
                      {!broken ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img.src}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                          onError={() => setBrokenImages((prev) => ({ ...prev, [index]: true }))}
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-2">
                          <Package className="h-4 w-4" aria-hidden="true" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Details */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="neutral">{product.category?.name ?? "—"}</Badge>
              {hasDiscount ? <Badge tone="success">Sale</Badge> : null}
            </div>

            <h1 className="mt-4 break-words text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              {product.averageRating !== null && product.reviewCount > 0 ? (
                <div className="flex items-center gap-2">
                  <Stars value={product.averageRating} />
                  <span className="font-medium text-foreground">{product.averageRating.toFixed(1)}</span>
                  <span className="text-muted-2">({product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"})</span>
                </div>
              ) : (
                <span className="text-muted-2">No reviews yet</span>
              )}
              {product.salesCount > 0 ? <span className="text-muted-2">{product.salesCount} sold</span> : null}
            </div>

            <p className="mt-5 text-base leading-7 text-muted">{product.shortDescription}</p>

            <div className="mt-6 rounded-xl border border-border bg-surface-muted/60 p-5">
              <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
                <p className="text-3xl font-semibold tracking-tight text-foreground">
                  {formatPrice(product.effectivePrice)}
                </p>
                {hasDiscount ? (
                  <p className="pb-1 text-sm text-muted-2 line-through">{formatPrice(product.regularPrice)}</p>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-muted-2">
                {hasDiscount ? "Discounted price shown." : "Final price shown."} Digital delivery after purchase.
              </p>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Button
                  size="lg"
                  className="sm:min-w-44"
                  onClick={handleAddToCart}
                  disabled={authPending || isBlockedRole || isOwnProduct}
                >
                  {authPending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShoppingCart className="h-4 w-4" aria-hidden="true" />}
                  {isInCart ? `Add another (${cartQty} in cart)` : "Add to cart"}
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/cart">View cart</Link>
                </Button>
                <Button
                  type="button"
                  variant={isCompared(product.id) ? "secondary" : "outline"}
                  size="lg"
                  onClick={handleToggleCompare}
                  aria-pressed={isCompared(product.id)}
                >
                  <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                  {isCompared(product.id) ? "Compared" : "Compare"}
                </Button>
              </div>

              {isInCart ? (
                <p className="mt-3 text-xs text-muted-2">This product is in your cart ({cartQty}/{MAX_ITEM_QUANTITY}). You can purchase up to {MAX_ITEM_QUANTITY} copies/licenses per checkout.</p>
              ) : !isAuthenticated ? (
                <p className="mt-3 text-xs text-muted-2">You can add items as a guest. You&apos;ll sign in before checkout when checkout is available.</p>
              ) : isBlockedRole ? (
                <p className="mt-3 text-xs text-muted-2">Admin and seller accounts cannot purchase products.</p>
              ) : isOwnProduct ? (
                <p className="mt-3 text-xs text-muted-2">You cannot purchase your own product.</p>
              ) : (
                <p className="mt-3 text-xs text-muted-2">You can purchase up to {MAX_ITEM_QUANTITY} copies/licenses per product in one checkout.</p>
              )}
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-2">Seller</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-foreground">{product.seller?.name ?? "PixelMart seller"}</p>
                  {product.seller?.isVerified === true ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400" title="Verified Seller">
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Verified Seller</span>
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-muted-2">{product.seller?.isVerified === true ? "Identity verified by PixelMart" : "Marketplace seller"}</p>
              </div>
              <div className="rounded-xl border border-border bg-surface p-4">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-2">File details</p>
                <p className="mt-2 text-sm font-semibold text-foreground">{formatFileType(product.fileType)}</p>
                <p className="mt-1 text-xs text-muted-2">{formatFileSize(product.fileSize)}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted">
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-brand" aria-hidden="true" />Secure purchase flow</span>
              <span className="inline-flex items-center gap-2"><Download className="h-4 w-4 text-brand" aria-hidden="true" />Digital download product</span>
              <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-brand" aria-hidden="true" />Approved listing</span>
            </div>
          </div>
        </div>
      </div>

      <div id="product-details" className="border-t border-border bg-surface">
        <div className="container-shell py-10 sm:py-14">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <section>
                <h2 className="text-xl font-semibold tracking-tight text-foreground">Product description</h2>
                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-muted sm:text-base">
                  {product.fullDescription || product.shortDescription}
                </p>
              </section>

              {product.tags.length > 0 ? (
                <section>
                  <h2 className="text-base font-semibold tracking-tight text-foreground">Tags</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <span key={tag} className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-muted px-3 py-1 text-xs text-muted">
                        <Tag className="h-3 w-3" aria-hidden="true" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </section>
              ) : null}

              <section>
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">Customer reviews</h2>
                    <p className="mt-1 text-sm text-muted">Real reviews from verified purchases.</p>
                  </div>
                </div>

                {isAuthenticated && user?.role === "BUYER" ? (
                  <div className="mt-6 rounded-xl border border-border bg-surface-muted/30 p-5">
                    <h3 className="text-sm font-semibold text-foreground">Your review</h3>
                    {myReviewForProduct ? (
                      <div className="mt-3 space-y-2 text-sm">
                        <p className="text-muted">You already reviewed this product.</p>
                        <div className="flex items-center gap-2"><Stars value={myReviewForProduct.rating} /><span className="font-medium text-foreground">{myReviewForProduct.rating}/5</span></div>
                        {myReviewForProduct.comment ? <p className="text-muted">{myReviewForProduct.comment}</p> : null}
                        <p className="text-xs text-muted-2">You can manage your review from the Buyer Dashboard.</p>
                      </div>
                    ) : eligibleOrderId ? (
                      <div className="mt-3 space-y-3">
                        {reviewNotice ? <p className="text-sm text-muted">{reviewNotice}</p> : null}
                        <div>
                          <label className="mb-1 block text-xs font-medium text-muted">Rating</label>
                          <select
                            className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
                            value={reviewRating}
                            onChange={(e) => setReviewRating(Number(e.target.value))}
                            disabled={reviewSubmitting}
                          >
                            {[5,4,3,2,1].map((n) => <option key={n} value={n}>{n} star{n === 1 ? "" : "s"}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-medium text-muted">Comment (optional)</label>
                          <textarea
                            className="min-h-[96px] w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            maxLength={1000}
                            placeholder="Share your experience with this product..."
                            disabled={reviewSubmitting}
                          />
                        </div>
                        <Button size="sm" onClick={() => void submitReview()} disabled={reviewSubmitting}>
                          {reviewSubmitting ? "Submitting..." : "Submit review"}
                        </Button>
                        <p className="text-xs text-muted-2">Only verified paid purchases can be reviewed. Backend verification is authoritative.</p>
                      </div>
                    ) : (
                      <p className="mt-3 text-sm text-muted">You can review this product after a verified paid purchase.</p>
                    )}
                  </div>
                ) : !isAuthenticated ? (
                  <div className="mt-6 rounded-xl border border-border bg-surface-muted/30 p-4 text-sm text-muted">
                    <Link href="/login" className="font-medium text-brand hover:text-brand-hover">Sign in</Link> to review products you&apos;ve purchased.
                  </div>
                ) : null}

                {reviewsLoading ? (
                  <div className="mt-6 space-y-4">
                    {Array.from({ length: 2 }).map((_, i) => (
                      <div key={i} className="rounded-xl border border-border bg-surface p-5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="mt-3 h-4 w-full" />
                        <Skeleton className="mt-2 h-4 w-4/5" />
                      </div>
                    ))}
                  </div>
                ) : reviews && reviews.reviews.length > 0 ? (
                  <div className="mt-6 space-y-4">
                    {reviews.reviews.map((review) => (
                      <Card key={review.id} className="border-border shadow-xs">
                        <CardContent className="p-5">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-foreground">{review.reviewer?.name ?? "Buyer"}</p>
                              <p className="mt-1 text-xs text-muted-2">{formatDate(review.createdAt) || "Verified review"}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Stars value={review.rating} />
                              <span className="text-sm font-medium text-foreground">{review.rating}.0</span>
                            </div>
                          </div>
                          <p className="mt-4 text-sm leading-6 text-muted">
                            {review.comment ? review.comment : "Rated this product after a verified purchase."}
                          </p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-xl border border-dashed border-border-strong bg-surface-muted/40 px-6 py-10 text-center">
                    <p className="text-sm font-medium text-foreground">No reviews yet</p>
                    <p className="mt-2 text-sm text-muted">Reviews from verified buyers will appear here.</p>
                  </div>
                )}
              </section>
            </div>

            <aside className="space-y-4">
              <div className="rounded-xl border border-border bg-surface-muted/40 p-5">
                <h2 className="text-base font-semibold text-foreground">At a glance</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-2">Category</dt>
                    <dd className="text-right font-medium text-foreground">{product.category?.name ?? "â€”"}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-2">File type</dt>
                    <dd className="text-right font-medium text-foreground">{formatFileType(product.fileType)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-2">File size</dt>
                    <dd className="text-right font-medium text-foreground">{formatFileSize(product.fileSize)}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-2">Rating</dt>
                    <dd className="text-right font-medium text-foreground">
                      {product.averageRating !== null && product.reviewCount > 0 ? `${product.averageRating.toFixed(1)} / 5` : "No ratings"}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <dt className="text-muted-2">Sales</dt>
                    <dd className="text-right font-medium text-foreground">{product.salesCount > 0 ? product.salesCount : "—"}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <div className="container-shell py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">Related products</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">More you may like</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {product.category?.name ? `More approved products in ${product.category.name}.` : "More approved products from the marketplace."}
            </p>
          </div>
          {product.category?.id ? (
            <Link href={`/products?category=${encodeURIComponent(product.category.id)}`} className="hidden text-sm font-medium text-brand hover:text-brand-hover sm:inline-flex">
              View category
            </Link>
          ) : null}
        </div>

        {relatedLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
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
        ) : related.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-dashed border-border-strong bg-surface px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">No related products found</p>
            <p className="mt-2 text-sm text-muted">Check back later for more products in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
}


