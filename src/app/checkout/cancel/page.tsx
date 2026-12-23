import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, XCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Checkout cancelled",
  description: "Your PixelMart checkout was cancelled.",
};

export default function CheckoutCancelPage() {
  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <Card className="border-border/80 shadow-md">
          <CardHeader className="space-y-3">
            <p className="text-sm font-medium text-brand">Checkout</p>
            <CardTitle className="text-2xl sm:text-3xl">Checkout cancelled</CardTitle>
            <CardDescription className="text-sm leading-6">
              Your Stripe checkout was cancelled and no payment was confirmed by PixelMart.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10" aria-live="polite">
              <XCircle className="mt-0.5 h-5 w-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
              <div>
                <p className="font-medium text-amber-900 dark:text-amber-200">No payment was completed.</p>
                <p className="mt-1 text-sm leading-6 text-amber-800 dark:text-amber-300/90">
                  If you still want these items, you can return to your cart and try again when you&apos;re ready.
                </p>
              </div>
            </div>

            <Alert>
              <AlertTitle>Need help?</AlertTitle>
              <AlertDescription className="leading-6">
                If you were charged unexpectedly, do not assume the order is complete. Payment confirmation is only shown after backend verification.
              </AlertDescription>
            </Alert>
          </CardContent>

          <CardFooter className="flex flex-col gap-3 border-t border-border sm:flex-row sm:justify-end">
            <Button asChild variant="outline">
              <Link href="/products">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Continue shopping
              </Link>
            </Button>
            <Button asChild>
              <Link href="/cart">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Return to cart
              </Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
