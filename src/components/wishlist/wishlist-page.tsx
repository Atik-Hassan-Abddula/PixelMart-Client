"use client";

import Link from "next/link";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCart } from "@/components/cart/cart-provider";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { useState } from "react";
import { formatPrice, getProductThumbnailUrl } from "@/lib/public-api";

export function WishlistPage() {
  const { items, isReady, removeItem } = useWishlist();
  const { addItem } = useCart();
  const [pendingRemove, setPendingRemove] = useState<{ productId: string; name: string } | null>(null);

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">Saved items</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Wishlist</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Products you saved for later. Saved items stay here until you remove them.
          </p>
        </div>
        <Link href="/products" className="text-sm font-medium text-brand hover:text-brand-hover">Explore products</Link>
      </div>

      {!isReady ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-border bg-surface">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-3 p-5"><Skeleton className="h-4 w-24" /><Skeleton className="h-5 w-full" /><Skeleton className="h-4 w-2/3" /></div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <Heart className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">No saved products yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            Save products you like by clicking the heart icon. They won&apos;t be added to your cart.
          </p>
          <Button asChild className="mt-6"><Link href="/products">Browse products</Link></Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const hasDiscount = typeof item.discountPrice === "number" && item.discountPrice < item.regularPrice;
            return (
              <article key={item.productId} className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-xs">
                <Link href={`/products/${item.productId}`} className="relative aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                  {item.thumbnailAvailable ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getProductThumbnailUrl(item.productId)} alt={`${item.name} thumbnail`} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-soft via-surface to-surface-muted text-muted-2">
                      <Heart className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-2">{item.categoryName ?? "Digital product"}</p>
                  <Link href={`/products/${item.productId}`} className="mt-2 line-clamp-2 text-base font-semibold tracking-tight text-foreground hover:text-brand">
                    {item.name}
                  </Link>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{item.shortDescription}</p>
                  <div className="mt-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-foreground">{formatPrice(item.effectivePrice)}</p>
                      {hasDiscount ? <p className="text-xs text-muted-2 line-through">{formatPrice(item.regularPrice)}</p> : null}
                    </div>
                  </div>
                  <div className="mt-5 flex flex-col gap-3 border-t border-border pt-4 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 w-full min-[420px]:w-auto"
                      onClick={() => {
                        const result = addItem({
                          productId: item.productId,
                          name: item.name,
                          shortDescription: item.shortDescription,
                          categoryName: item.categoryName,
                          sellerName: item.sellerName,
                          regularPrice: item.regularPrice,
                          discountPrice: item.discountPrice,
                          effectivePrice: item.effectivePrice,
                          thumbnailAvailable: item.thumbnailAvailable,
                          fileType: item.fileType,
                        });
                        if (result.added) toast.success("Added to cart.");
                        else if (result.reason === "max_quantity") toast.info("This digital product is already in your cart (maximum quantity reached).");
                        else toast.error("Could not add this item to cart.");
                      }}
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Add to cart
                    </Button>
                    <button
                      type="button"
                      onClick={() => setPendingRemove({ productId: item.productId, name: item.name })}
                      className="inline-flex items-center justify-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-danger min-[420px]:justify-start"
                      aria-label={`Remove ${item.name} from wishlist`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingRemove !== null}
        title="Remove from wishlist?"
        description={pendingRemove ? `Are you sure you want to remove "${pendingRemove.name}" from your wishlist?` : "Are you sure you want to remove this product from your wishlist?"}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (!pendingRemove) return;
          removeItem(pendingRemove.productId);
          toast.success("Removed from wishlist.");
          setPendingRemove(null);
        }}
      />
    </div>
  );
}
