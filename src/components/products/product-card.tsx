"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { MAX_ITEM_QUANTITY } from "@/lib/cart";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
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
  const showImage = product.thumbnailAvailable && !imgError;
  const hasDiscount = typeof product.discountPrice === "number" && product.discountPrice < product.regularPrice;
  const discountPercent = hasDiscount && product.regularPrice > 0
    ? Math.round(((product.regularPrice - (product.discountPrice as number)) / product.regularPrice) * 100)
    : 0;
  const saved = isSaved(product.id);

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

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm",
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
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              onLoad={(e) => {
                const img = e.currentTarget;
                if (img.naturalWidth <= 2 || img.naturalHeight <= 2) setImgError(true);
              }}
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-soft via-surface to-surface-muted">
              <div className="text-center">
                <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-white/80 text-brand shadow-xs">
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
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand shadow-xs">
            {discountPercent > 0 ? `-${discountPercent}%` : "Sale"}
          </span>
        ) : null}
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className={cn(
            "absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            saved ? "border-rose-200 text-rose-500 hover:bg-rose-50" : "border-border text-muted hover:text-rose-500 hover:border-rose-200"
          )}
        >
          <Heart className={cn("h-4 w-4", saved && "fill-current")} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <Badge tone="neutral" className="max-w-[68%] truncate">
            {product.category?.name ?? "Digital product"}
          </Badge>
          <Rating value={product.averageRating} count={product.reviewCount} />
        </div>

        <Link href={`/products/${product.id}`} className="block">
          <h3 className="line-clamp-2 min-h-[3rem] text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-brand">
            {product.name}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 min-h-[2.75rem] text-sm leading-6 text-muted">
          {product.shortDescription}
        </p>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <p className="text-lg font-semibold tracking-tight text-foreground">{formatPrice(product.effectivePrice)}</p>
              {hasDiscount ? (
                <p className="text-sm text-muted-2 line-through">{formatPrice(product.regularPrice)}</p>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted-2">
              {product.fileType.split("/").pop()?.toUpperCase() || "Digital"} file
              {product.salesCount > 0 ? <span> · {product.salesCount} sold</span> : null}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="truncate text-xs text-muted">
            By <span className="font-medium text-foreground/80">{product.seller?.name ?? "PixelMart seller"}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 px-3" onClick={handleAddToCart} aria-label={`Add ${product.name} to cart`}>
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden lg:inline">Add to cart</span>
              <span className="lg:hidden">Add</span>
            </Button>
            <Link
              href={`/products/${product.id}`}
              className="inline-flex h-9 shrink-0 items-center rounded-md px-1 text-sm font-medium text-brand transition-colors hover:text-brand-hover"
              aria-label={`View details for ${product.name}`}
            >
              View
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}


