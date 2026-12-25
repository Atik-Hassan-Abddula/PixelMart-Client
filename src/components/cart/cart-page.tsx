"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Loader2, Minus, Package, Plus, ShieldCheck, ShoppingCart, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useCart } from "@/components/cart/cart-provider";
import { MAX_ITEM_QUANTITY } from "@/lib/cart";
import { useAuthSession } from "@/hooks/use-auth-session";
import {
  ApiError,
  createCheckoutSession,
  formatPrice,
  getProductThumbnailUrl,
  getPublicProductById,
  type PublicProductDetail,
} from "@/lib/public-api";

type CartLineState =
  | { status: "loading"; productId: string }
  | { status: "available"; productId: string; product: PublicProductDetail }
  | { status: "unavailable"; productId: string; message: string };

function formatFileType(mime: string): string {
  const part = mime.split("/").pop() || mime;
  return part.replace(/[^a-z0-9.+-]/gi, "").toUpperCase() || "FILE";
}

function isStripeCheckoutUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "checkout.stripe.com";
  } catch {
    return false;
  }
}

function getCheckoutErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400:
        return error.message || "Some items in your cart are unavailable or invalid. Please review your cart and try again.";
      case 401:
        return "Please sign in to continue to checkout.";
      case 403:
        return "Only buyer accounts can start checkout.";
      case 409:
        return "This checkout could not be completed because of a conflict. Please try again.";
      case 503:
        return "Checkout is temporarily unavailable. Please try again later.";
      default:
        if (error.status >= 500) {
          return "Checkout is temporarily unavailable. Please try again in a moment.";
        }
        return "We couldn't start checkout. Please try again.";
    }
  }

  return "We couldn't connect to the server. Please check your connection and try again.";
}

export function CartPage() {
  const router = useRouter();
  const { isAuthenticated, isPending: isAuthPending, user } = useAuthSession();
  const { items, count, removeItem, updateQuantity, clearCart, isReady } = useCart();
  const [lines, setLines] = useState<Record<string, CartLineState>>({});
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [pendingRemove, setPendingRemove] = useState<{ productId: string; name: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!isReady || items.length === 0) return;

    void (async () => {
      const results = await Promise.all(
        items.map(async (item) => {
          try {
            const product = await getPublicProductById(item.productId);
            return { status: "available" as const, productId: item.productId, product };
          } catch {
            return {
              status: "unavailable" as const,
              productId: item.productId,
              message: "This product is no longer available for purchase.",
            };
          }
        }),
      );
      if (cancelled) return;
      setLines((prev) => {
        const next = { ...prev };
        for (const r of results) next[r.productId] = r;
        for (const key of Object.keys(next)) {
          if (!items.some((i) => i.productId === key)) delete next[key];
        }
        return next;
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [items, isReady]);

  const availableLines = useMemo(
    () => items
      .map((i) => lines[i.productId])
      .filter((l): l is Extract<CartLineState, { status: "available" }> => l?.status === "available"),
    [items, lines],
  );

  const unavailableCount = useMemo(
    () => items.filter((i) => lines[i.productId]?.status === "unavailable").length,
    [items, lines],
  );

  const isValidating = isReady && items.length > 0 && items.some((i) => !lines[i.productId] || lines[i.productId]?.status === "loading");

  const subtotal = availableLines.reduce((sum, l) => {
    const qty = items.find((i) => i.productId === l.productId)?.quantity ?? 1;
    return sum + l.product.regularPrice * qty;
  }, 0);
  const total = availableLines.reduce((sum, l) => {
    const qty = items.find((i) => i.productId === l.productId)?.quantity ?? 1;
    return sum + l.product.effectivePrice * qty;
  }, 0);
  const discount = Math.max(0, subtotal - total);

  const handleCheckout = async () => {
    if (isCheckingOut) return;

    if (availableLines.length === 0) {
      toast.error("Your cart has no available products to checkout.");
      return;
    }

    if (isAuthPending) {
      toast.info("Please wait while we confirm your sign-in status.");
      return;
    }

    if (!isAuthenticated) {
      router.push(`/login?next=${encodeURIComponent("/cart")}`);
      return;
    }

    if (user?.role && user.role !== "BUYER") {
      toast.error("Only buyer accounts can start checkout.");
      return;
    }

    const checkoutItems = availableLines.map((line) => {
      const qty = items.find((i) => i.productId === line.productId)?.quantity ?? 1;
      const safeQty = Number.isInteger(qty) && qty > 0 ? Math.min(qty, MAX_ITEM_QUANTITY) : 1;
      return { productId: line.productId, quantity: safeQty };
    });
    if (checkoutItems.length === 0) {
      toast.error("Your cart has no available products to checkout.");
      return;
    }

    setIsCheckingOut(true);
    try {
      const result = await createCheckoutSession(checkoutItems);

      if (!isStripeCheckoutUrl(result.checkoutUrl)) {
        throw new ApiError("Checkout session URL was invalid.", 500);
      }

      // Server confirmed the session and the URL passed validation; payment is still pending until Stripe completes.
      toast.success("Redirecting to secure checkout...");
      // Do not clear the cart here. It is cleared only after backend-verified payment.
      window.location.assign(result.checkoutUrl);
    } catch (error) {
      toast.error(getCheckoutErrorMessage(error));
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">Shopping cart</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Your cart</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Review your selected digital products. Prices shown here are refreshed from live product data.
          </p>
        </div>
        <Link href="/products" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:text-brand-hover">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Continue shopping
        </Link>
      </div>

      {!isReady ? (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex gap-4">
                  <Skeleton className="h-24 w-32 rounded-lg" />
                  <div className="flex-1 space-y-3">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center shadow-xs">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-brand-soft text-brand">
            <ShoppingCart className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">Your cart is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
            Browse the marketplace and add digital products you want to purchase.
          </p>
          <Button asChild className="mt-6">
            <Link href="/products">Explore products</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="space-y-4">
            {unavailableCount > 0 ? (
              <Alert>
                <XCircle className="h-4 w-4" />
                <AlertTitle>Some items are unavailable</AlertTitle>
                <AlertDescription>
                  Unavailable products are excluded from the total. You can remove them to clean up your cart.
                </AlertDescription>
              </Alert>
            ) : null}

            {items.map((item) => {
              const line = lines[item.productId];
              const loading = !line || line.status === "loading";
              const unavailable = line?.status === "unavailable";
              const product = line?.status === "available" ? line.product : null;

              const displayName = product?.name ?? item.name;
              const displayCategory = product?.category?.name ?? item.categoryName ?? "Digital product";
              const displaySeller = product?.seller?.name ?? item.sellerName ?? "PixelMart seller";
              const displayRegular = product?.regularPrice ?? item.regularPrice;
              const displayDiscount = product ? product.discountPrice : item.discountPrice;
              const displayEffective = product?.effectivePrice ?? item.effectivePrice;
              const hasDiscount = typeof displayDiscount === "number" && displayDiscount < displayRegular;
              const showImage = (product?.thumbnailAvailable ?? item.thumbnailAvailable) === true;

              return (
                <div key={item.productId} className="rounded-xl border border-border bg-surface p-4 shadow-xs sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <Link href={`/products/${item.productId}`} className="shrink-0">
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-surface-muted sm:w-40">
                        {showImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={getProductThumbnailUrl(item.productId)}
                            alt={`${displayName} thumbnail`}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-soft via-surface to-surface-muted text-brand">
                            <Package className="h-7 w-7" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-wide text-muted-2">{displayCategory}</p>
                          <Link href={`/products/${item.productId}`} className="mt-1 block text-base font-semibold tracking-tight text-foreground hover:text-brand">
                            {displayName}
                          </Link>
                          <p className="mt-1 text-sm text-muted">By {displaySeller}</p>
                          <p className="mt-2 text-xs text-muted-2">{formatFileType(product?.fileType ?? item.fileType)} · Digital product · Qty {item.quantity || 1}</p>
                          {unavailable ? (
                            <p className="mt-3 text-sm font-medium text-danger">{line.message}</p>
                          ) : null}
                        </div>

                        <div className="flex flex-col items-start gap-3 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between sm:flex-col sm:items-end">
                          <div className="text-left sm:text-right">
                            {loading ? (
                              <Skeleton className="h-6 w-20" />
                            ) : (
                              <>
                                <p className={unavailable ? "text-base font-semibold text-muted-2 line-through" : "text-base font-semibold text-foreground"}>
                                  {formatPrice(displayEffective * (item.quantity || 1))}
                                </p>
                                {hasDiscount ? (
                                  <p className="text-xs text-muted-2 line-through">{formatPrice(displayRegular * (item.quantity || 1))}</p>
                                ) : null}
                                {!loading && !unavailable ? (
                                  <p className="mt-1 text-xs text-muted-2">{item.quantity > 1 ? `${formatPrice(displayEffective)} each • Live price` : "Live price"}</p>
                                ) : null}
                              </>
                            )}
                          </div>

                          <div className="flex flex-col items-end gap-2">
                            <div className="inline-flex items-center rounded-md border border-border bg-surface">
                              <button
                                type="button"
                                onClick={() => {
                                  if ((item.quantity || 1) <= 1) {
                                    setPendingRemove({ productId: item.productId, name: displayName });
                                    return;
                                  }
                                  const r = updateQuantity(item.productId, (item.quantity || 1) - 1);
                                  if (!r.updated) toast.error("Could not update quantity.");
                                }}
                                className="inline-flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-50"
                                aria-label={`Decrease quantity for ${displayName}`}
                                disabled={isCheckingOut}
                              >
                                <Minus className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <span className="min-w-10 px-2 text-center text-sm font-medium text-foreground" aria-label={`Quantity for ${displayName}`}>
                                {item.quantity || 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const r = updateQuantity(item.productId, (item.quantity || 1) + 1);
                                  if (!r.updated) {
                                    if (r.reason === "max_quantity") toast.info(`Maximum quantity reached (${MAX_ITEM_QUANTITY} per product).`);
                                    else toast.error("Could not update quantity.");
                                  }
                                }}
                                className="inline-flex h-9 w-9 items-center justify-center text-muted transition-colors hover:bg-surface-muted hover:text-foreground disabled:opacity-50"
                                aria-label={`Increase quantity for ${displayName}`}
                                disabled={isCheckingOut || (item.quantity || 1) >= MAX_ITEM_QUANTITY}
                                title={(item.quantity || 1) >= MAX_ITEM_QUANTITY ? `Maximum quantity reached (${MAX_ITEM_QUANTITY} per product)` : "Increase quantity"}
                              >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => setPendingRemove({ productId: item.productId, name: displayName })}
                              className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-danger"
                              aria-label={`Remove ${displayName} from cart`}
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  toast.success("Cart cleared.");
                }}
                className="text-sm font-medium text-muted underline-offset-4 hover:text-foreground hover:underline"
              >
                Clear cart
              </button>
              <p className="text-sm text-muted-2">{count} {count === 1 ? "item" : "items"}</p>
            </div>
          </div>

          <aside className="rounded-xl border border-border bg-surface p-6 shadow-xs lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Order summary</h2>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Subtotal</span>
                <span className="font-medium text-foreground">{isValidating ? "Calculating..." : formatPrice(subtotal)}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted">Discount</span>
                <span className="font-medium text-foreground">{isValidating ? "—" : discount > 0 ? `-${formatPrice(discount)}` : formatPrice(0)}</span>
              </div>
              <div className="border-t border-border pt-3 flex items-center justify-between gap-4">
                <span className="text-base font-semibold text-foreground">Total</span>
                <span className="text-base font-semibold text-foreground">{isValidating ? "Calculating..." : formatPrice(total)}</span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-muted-2">
              Totals are calculated from current product prices. Final checkout amounts are validated by the server.
            </p>

            <Button
              className="mt-6 w-full"
              size="lg"
              onClick={() => void handleCheckout()}
              disabled={isValidating || isCheckingOut || availableLines.length === 0}
            >
              {isCheckingOut ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {isCheckingOut ? "Redirecting to checkout..." : "Proceed to checkout"}
            </Button>

            <div className="mt-4 rounded-lg bg-surface-muted px-3 py-3 text-xs leading-5 text-muted">
              <p className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span>You&apos;ll be redirected to Stripe&apos;s secure checkout after the server validates your cart. Your cart is kept until payment is confirmed.</span>
              </p>
            </div>
          </aside>
        </div>
      )}

      <ConfirmDialog
        open={pendingRemove !== null}
        title="Remove this product?"
        description={pendingRemove ? `Are you sure you want to remove "${pendingRemove.name}" from your cart?` : "Are you sure you want to remove this product from your cart?"}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onCancel={() => setPendingRemove(null)}
        onConfirm={() => {
          if (!pendingRemove) return;
          removeItem(pendingRemove.productId);
          toast.success("Removed from cart.");
          setPendingRemove(null);
        }}
      />
    </div>
  );
}
