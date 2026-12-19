import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSuccess } from "@/components/checkout/checkout-success";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Checkout success",
  description: "Verify your PixelMart checkout payment status.",
};

function CheckoutSuccessFallback() {
  return (
    <div className="container-shell py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <Card className="border-border/80 shadow-md">
          <CardHeader className="space-y-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<CheckoutSuccessFallback />}>
      <CheckoutSuccess />
    </Suspense>
  );
}
