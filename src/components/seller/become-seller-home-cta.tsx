"use client";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { useAuthSession } from "@/hooks/use-auth-session";

export function BecomeSellerHomeCta() {
  const { user, isPending } = useAuthSession();
  const isSeller = user?.role === "SELLER";
  const primaryHref = isSeller ? "/dashboard/seller" : "/become-a-seller";
  const primaryLabel = isSeller ? "Go to Seller Dashboard" : "Become a Seller";

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
      <Link href={primaryHref} className={buttonStyles({ variant: "primary", size: "lg" })} aria-busy={isPending || undefined}>
        {primaryLabel}
      </Link>
      <Link
        href="/products"
        className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#334155] px-6 text-sm font-medium text-white transition-colors hover:bg-[#162033] sm:text-base"
      >
        Explore Products
      </Link>
    </div>
  );
}
