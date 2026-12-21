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
        className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-slate-300 bg-transparent px-6 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-[#3a4b66] dark:text-slate-100 dark:hover:bg-white/[0.06] sm:text-base"
      >
        Explore Products
      </Link>
    </div>
  );
}
