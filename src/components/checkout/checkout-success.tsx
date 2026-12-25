"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CircleAlert, Clock3, Loader2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/components/cart/cart-provider";
import { API_BASE_URL } from "@/lib/public-api";

type VerificationState =
  | { status: "loading" }
  | { status: "verified"; orderId: string; paidAt: string | null }
  | { status: "pending"; message: string }
  | { status: "error"; message: string };

type VerificationResponse = {
  success?: boolean;
  message?: string;
  data?: {
    orderId?: string;
    paid?: boolean;
    paidAt?: string | null;
    paymentStatus?: string;
    orderPaymentStatus?: string;
  };
};

function formatPaidAt(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function CheckoutSuccess() {
  const searchParams = useSearchParams();
  const sessionId = (searchParams.get("session_id") || "").trim();
  const { clearCart } = useCart();
  const [state, setState] = useState<VerificationState>({ status: "loading" });
  // Tracks the checkout session that already showed its payment-confirmed toast so
  // re-renders or repeated verification polls never duplicate the toast.
  const paidToastSessionRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function verify() {
      if (!sessionId) {
        setState({
          status: "error",
          message: "Missing checkout session information. We can't verify this payment without a session ID.",
        });
        return;
      }

      setState({ status: "loading" });
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/payments/checkout/session?session_id=${encodeURIComponent(sessionId)}`,
          {
            method: "GET",
            credentials: "include",
            headers: { Accept: "application/json" },
            cache: "no-store",
          }
        );

        let payload: VerificationResponse | null = null;
        try {
          payload = (await res.json()) as VerificationResponse;
        } catch {
          payload = null;
        }

        if (cancelled) return;

        if (res.status === 401) {
          setState({
            status: "error",
            message: "Please sign in to verify this payment. For security, payment status is only shown to the buyer who owns the checkout session.",
          });
          return;
        }

        if (res.status === 404) {
          setState({
            status: "error",
            message: "We couldn't find a checkout record for this session. If you just paid, the confirmation may take a moment to appear.",
          });
          return;
        }

        if (!res.ok) {
          setState({
            status: "error",
            message:
              payload?.message ||
              "We couldn't verify your payment status right now. Please try again.",
          });
          return;
        }

        const data = payload?.data;
        if (data?.paid) {
          if (paidToastSessionRef.current !== sessionId) {
            paidToastSessionRef.current = sessionId;
            toast.success("Payment confirmed. Your order is now marked as paid.");
          }
          // Clear cart only after backend-confirmed successful verification.
          clearCart();
          setState({
            status: "verified",
            orderId: data.orderId || "",
            paidAt: data.paidAt ?? null,
          });
          return;
        }

        setState({
          status: "pending",
          message:
            payload?.message ||
            "Your checkout was returned to PixelMart, but payment is not confirmed yet. If you completed payment, confirmation may take a moment.",
        });
      } catch {
        if (!cancelled) {
          setState({
            status: "error",
            message:
              "We couldn't reach the server to verify your payment. Please check your connection and try again.",
          });
        }
      }
    }

    void verify();
    return () => {
      cancelled = true;
    };
  }, [sessionId, clearCart]);

  const paidAtLabel = state.status === "verified" ? formatPaidAt(state.paidAt) : null;

  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <Card className="border-border/80 shadow-md">
          <CardHeader className="space-y-3">
            <p className="text-sm font-medium text-brand">Checkout</p>
            <CardTitle className="text-2xl sm:text-3xl">
              {state.status === "verified" ? "Payment confirmed" : "Checkout status"}
            </CardTitle>
            <CardDescription className="text-sm leading-6">
              We verify payment status with the PixelMart backend before showing confirmation.
              Returning from Stripe does not by itself confirm payment.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            {state.status === "loading" ? (
              <div className="space-y-4" aria-live="polite">
                <div className="flex items-center gap-3 rounded-lg border border-border bg-surface-muted p-4 text-sm text-muted">
                  <Loader2 className="h-5 w-5 animate-spin text-brand" aria-hidden="true" />
                  Verifying your payment status...
                </div>
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            ) : null}

            {state.status === "verified" ? (
              <div className="space-y-4" aria-live="polite">
                <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-green-700 dark:text-emerald-400" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-green-900 dark:text-emerald-200">Your payment has been confirmed.</p>
                    <p className="mt-1 text-sm leading-6 text-green-800 dark:text-emerald-300/90">
                      Thank you for your purchase. Your order is marked as paid in PixelMart.
                    </p>
                  </div>
                </div>
                <div className="rounded-lg border border-border bg-surface-muted p-4 text-sm">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-muted">Order reference</span>
                    <span className="font-medium text-foreground break-all">{state.orderId || "Available in your account"}</span>
                  </div>
                  <Separator className="my-3" />
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-muted">Payment status</span>
                    <span className="font-medium text-green-700 dark:text-emerald-400">Confirmed</span>
                  </div>
                  {paidAtLabel ? (
                    <>
                      <Separator className="my-3" />
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-muted">Confirmed at</span>
                        <span className="font-medium text-foreground">{paidAtLabel}</span>
                      </div>
                    </>
                  ) : null}
                </div>
              </div>
            ) : null}

            {state.status === "pending" ? (
              <Alert aria-live="polite">
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>Payment not confirmed yet</AlertTitle>
                <AlertDescription className="leading-6">
                  {state.message}
                </AlertDescription>
              </Alert>
            ) : null}

            {state.status === "error" ? (
              <Alert variant="destructive" aria-live="polite">
                <CircleAlert className="h-4 w-4" aria-hidden="true" />
                <AlertTitle>We can&apos;t confirm this payment</AlertTitle>
                <AlertDescription className="leading-6">
                  {state.message}
                </AlertDescription>
              </Alert>
            ) : null}

            {!sessionId ? (
              <p className="text-sm text-muted">
                No <code className="rounded bg-surface-muted px-1 py-0.5 text-xs">session_id</code> was provided in the URL.
              </p>
            ) : null}
          </CardContent>

          <CardFooter className="flex flex-col gap-3 border-t border-border sm:flex-row sm:justify-end">
            <Button asChild variant="outline">
              <Link href="/products">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Continue shopping
              </Link>
            </Button>
            <Button asChild>
              <Link href="/cart">View cart</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
