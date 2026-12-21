import Link from "next/link";
import { ArrowLeft, Compass, Home, ShoppingBag } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="bg-background">
      <section className="container-shell py-14 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-sm">
            <div className="relative min-h-[300px] sm:min-h-[420px] lg:min-h-[560px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=1400&q=80"
                alt="Abstract digital artwork representing a missing page"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/70 via-[#0b1220]/20 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220]/20 via-transparent to-transparent" />
              <div className="absolute left-6 top-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                PixelMart marketplace
              </div>
              <div className="absolute bottom-6 left-6 right-6 max-w-sm rounded-xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm">
                <p className="text-sm font-medium text-white">Lost your way?</p>
                <p className="mt-1 text-sm leading-6 text-white/75">
                  The page may be unavailable, but great digital products are still here to explore.
                </p>
              </div>
            </div>
          </div>

          <div className="max-w-xl lg:pl-2">
            <p className="inline-flex items-center rounded-full border border-border bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-brand">
              Error 404
            </p>
            <p className="mt-6 text-[4.5rem] font-semibold leading-none tracking-tight text-foreground sm:text-[6rem] lg:text-[7rem]">
              404
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Oops! Page Not Found
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted sm:text-lg">
              The page you&apos;re looking for might have been moved, deleted, or doesn&apos;t exist.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/" className={buttonStyles({ variant: "primary", size: "lg" })}>
                <Home className="h-4 w-4" aria-hidden="true" />
                Back to Homepage
              </Link>
              <Link href="/products" className={buttonStyles({ variant: "outline", size: "lg" })}>
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Explore Products
              </Link>
            </div>

            <div className="mt-8 border-t border-border pt-5">
              <Link href="/faq" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-foreground">
                <ArrowLeft className="h-4 w-4 rotate-180" aria-hidden="true" />
                Visit our FAQ for help
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
