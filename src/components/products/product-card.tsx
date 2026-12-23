"use client";

import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Eye, GitCompareArrows, Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { MAX_ITEM_QUANTITY } from "@/lib/cart";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { useCompare } from "@/components/compare/compare-provider";
import { MAX_COMPARE_ITEMS } from "@/lib/compare";
import { formatPrice, getProductThumbnailUrl, type PublicProduct } from "@/lib/public-api";
import { cn } from "@/lib/utils";

type ProductCardProps = {
  product: PublicProduct;
  className?: string;
};

function Rating({ value, count }: { value: number | null; count: number }) {
  if (value === null || count === 0) {
    return <span className="text-xs text-muted-2">No reviews yet</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
      <span className="font-medium text-foreground">{value.toFixed(1)}</span>
      <span className="text-muted-2">({count})</span>
    </span>
  );
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const { addItem } = useCart();
  const { isSaved, toggleItem } = useWishlist();
  const { has: isCompared, addItem: addCompare, removeItem: removeCompare } = useCompare();
  const showImage = product.thumbnailAvailable && !imgError;
  const hasDiscount = typeof product.discountPrice === "number" && product.discountPrice < product.regularPrice;
  const discountPercent = hasDiscount && product.regularPrice > 0
    ? Math.round(((product.regularPrice - (product.discountPrice as number)) / product.regularPrice) * 100)
    : 0;
  const saved = isSaved(product.id);
  const compared = isCompared(product.id);

  function handleAddToCart() {
    const result = addItem({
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
  }

  function handleToggleSave() {
    const result = toggleItem({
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
    toast.success(result.saved ? "Saved to wishlist." : "Removed from wishlist.");
  }

  function handleToggleCompare() {
    if (compared) {
      removeCompare(product.id);
      toast.success("Removed from compare.");
      return;
    }
    const result = addCompare(product.id);
    if (result.added) {
      toast.success("Added to compare.");
      return;
    }
    if (result.reason === "limit") {
      toast.error(`You can compare up to ${MAX_COMPARE_ITEMS} products at a time.`);
      return;
    }
    toast.error("Could not add this product to compare.");
  }

  return (
    <article
      className={cn(
        "group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-sm transition-[transform,box-shadow,border-color,background-color,color] duration-300 ease-out hover:-translate-y-1 hover:border-border-strong/80 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
        <Link href={`/products/${product.id}`} className="block h-full w-full" aria-label={`View ${product.name}`}>
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={getProductThumbnailUrl(product.id)}
              alt={`${product.name} thumbnail`}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth <= 2 || img.naturalHeight <= 2) setImgError(true);
              }}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-soft via-surface to-surface-muted">
              <div className="text-center">
                <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/85 text-brand shadow-xs ring-1 ring-border/60 dark:bg-slate-900/70">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 7.5 12 3 4 7.5 12 12l8-4.5ZM4 7.5V16.5L12 21l8-4.5V7.5" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 12v9" />
                  </svg>
                </div>
                <p className="px-4 text-xs font-medium text-muted-2">Digital product</p>
              </div>
            </div>
          )}
        </Link>
        {hasDiscount ? (
          <span className="absolute left-3 top-3 inline-flex items-center rounded-full border border-white/60 bg-white/95 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-brand shadow-sm backdrop-blur-sm dark:border-border/60 dark:bg-slate-950/85">
            {discountPercent > 0 ? `-${discountPercent}%` : "Sale"}
          </span>
        ) : null}
        <div className="absolute right-3 top-3 flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleCompare}
            aria-label={compared ? `Remove ${product.name} from compare` : `Add ${product.name} to compare`}
            aria-pressed={compared}
            title={compared ? "Remove from compare" : "Add to compare"}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-sm backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-slate-950/85",
              compared ? "border-brand/40 bg-brand-soft/90 text-brand hover:bg-brand-soft dark:border-brand/40" : "border-border/70 text-muted hover:border-brand/30 hover:text-brand"
            )}
          >
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleToggleSave}
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            aria-pressed={saved}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-sm backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-slate-950/85",
              saved ? "border-rose-200 text-rose-500 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-500/10" : "border-border/70 text-muted hover:border-rose-200 hover:text-rose-500 dark:hover:border-rose-500/30"
            )}
          >
            <Heart className={cn("h-4 w-4", saved && "fill-current")} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2 sm:gap-3">
          <Badge tone="neutral" className="max-w-full truncate sm:max-w-[68%]">
            {product.category?.name ?? "Digital product"}
          </Badge>
          <Rating value={product.averageRating} count={product.reviewCount} />
        </div>

        <Link href={`/products/${product.id}`} className="block">
          <h3 className="line-clamp-2 break-words text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-brand sm:min-h-[3rem]">
            {product.name}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-muted sm:min-h-[2.75rem]">
          {product.shortDescription}
        </p>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-2">
              <p className="min-w-0 break-words text-xl font-semibold tracking-tight text-foreground">{formatPrice(product.effectivePrice)}</p>
              {hasDiscount ? (
                <p className="text-sm text-muted-2 line-through">{formatPrice(product.regularPrice)}</p>
              ) : null}
            </div>
            <p className="mt-1.5 text-xs text-muted-2">
              <span className="font-medium text-muted">{product.fileType.split("/").pop()?.toUpperCase() || "Digital"} file</span>
            {product.salesCount > 0 ? <span> · {product.salesCount} sold</span> : null}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-border/80 pt-4">
          <p className="mb-4 flex items-center gap-1.5 truncate text-xs text-muted">
            <span className="truncate">By <span className="font-medium text-foreground/85">{product.seller?.name ?? "PixelMart seller"}</span></span>
            {product.seller?.isVerified === true ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400" title="Verified Seller" aria-label="Verified Seller">
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                <span>Verified</span>
              </span>
            ) : null}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="default"
              size="sm"
              className="h-10 min-w-0 flex-1 basis-[9rem] rounded-xl px-3 shadow-xs"
              onClick={handleAddToCart}
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Add to cart</span>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-10 min-w-0 flex-1 basis-[9rem] rounded-xl px-3 border-border-strong/80 bg-surface text-foreground hover:border-brand hover:bg-brand hover:text-white"
            >
              <Link href={`/products/${product.id}`} aria-label={`View details for ${product.name}`}>
                <Eye className="h-4 w-4" />
                <span>View Details</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

