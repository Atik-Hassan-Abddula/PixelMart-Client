import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, BarChart3, FileCheck2, PackagePlus, ShieldCheck, Store, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { BecomeSellerCta } from "@/components/seller/become-seller-cta";

export const metadata: Metadata = {
  title: "Become a Seller",
  description: "Apply to sell digital products on PixelMart. Learn how seller applications, product review, orders, and earnings work.",
};

const benefits = [
  { title: "Dedicated seller dashboard", description: "Manage listings, view orders, and track earnings from a seller-specific dashboard.", icon: Store },
  { title: "Structured product publishing", description: "Create product listings with pricing, files, and details, then submit them for admin review.", icon: PackagePlus },
  { title: "Order and earnings visibility", description: "See seller order activity and finance summaries based on real order data.", icon: BarChart3 },
  { title: "Built-in marketplace trust", description: "Role-based access, product approval, and verified purchase flows help keep the marketplace organized.", icon: ShieldCheck },
];

const steps = [
  { title: "Create a buyer account", description: "Sign in with a buyer account. Seller applications are submitted from the buyer account flow." },
  { title: "Submit your application", description: "Provide your store name and description. The application is sent for admin review." },
  { title: "Get reviewed", description: "An admin can approve or reject the application. While pending, you can track your status." },
  { title: "Start selling", description: "After approval, use the Seller Dashboard to create products, upload files, and manage orders." },
];

export default function BecomeSellerPage() {
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface">
        <div className="container-shell py-14 sm:py-18">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
            <div>
              <Badge tone="brand" className="mb-5">Sell on PixelMart</Badge>
              <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
                Turn your digital products into a real storefront.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg">
                PixelMart gives creators a place to publish digital products, reach buyers, and manage sales with a dedicated seller workflow.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="#apply" className={buttonStyles({ variant: "primary", size: "lg" })}>Start application</Link>
                <Link href="/products" className={buttonStyles({ variant: "secondary", size: "lg" })}>Explore marketplace</Link>
              </div>
              <div className="mt-8 grid gap-3 text-sm text-muted sm:grid-cols-2">
                {["Admin-reviewed seller applications", "Product approval workflow", "Seller order & earnings tracking", "Secure buyer checkout flow"].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-brand" aria-hidden="true" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div id="apply" className="scroll-mt-24">
              <BecomeSellerCta />
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell py-14 sm:py-16">
        <SectionHeading
          eyebrow="Why sell"
          title="Built for digital creators"
          description="PixelMart provides the core tools you need to apply, list products, and manage sales in one marketplace."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {benefits.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title} className="border-border/80">
                <CardContent className="p-6">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon className="h-5 w-5" aria-hidden="true" /></div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-surface-muted/30">
        <div className="container-shell py-14 sm:py-16">
          <SectionHeading eyebrow="How it works" title="From application to your first listing" description="The seller flow uses the existing PixelMart account and admin review process." align="center" />
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="rounded-xl border border-border bg-surface p-6 shadow-xs">
                <p className="text-sm font-semibold tracking-wide text-brand">0{index + 1}</p>
                <h3 className="mt-3 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell py-14 sm:py-16">
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/80">
            <CardContent className="p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand"><FileCheck2 className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="mt-4 text-lg font-semibold text-foreground">Product uploads & review</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Sellers can create product listings and upload product assets through the seller dashboard. Products go through admin review before public visibility.</p>
            </CardContent>
          </Card>
          <Card className="border-border/80">
            <CardContent className="p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand"><Wallet className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="mt-4 text-lg font-semibold text-foreground">Orders and earnings</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Seller dashboards include order and earnings views. The current backend finance calculation uses a <span className="font-medium text-foreground">10% platform commission</span> and <span className="font-medium text-foreground">90% seller share</span> for realized paid-order sales.</p>
            </CardContent>
          </Card>
          <Card className="border-border/80">
            <CardContent className="p-6">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="mt-4 text-lg font-semibold text-foreground">Fair marketplace rules</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Seller access and product publishing are controlled by platform rules and admin moderation. This helps protect buyers and maintain catalog quality.</p>
            </CardContent>
          </Card>
        </div>

        <div className="mt-10 rounded-2xl border border-border bg-surface p-8 sm:p-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-brand">Ready to apply?</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">Start with the existing seller application flow.</h2>
              <p className="mt-3 text-sm leading-7 text-muted">Buyers can apply from their dashboard. Approved sellers can go directly to the Seller Dashboard.</p>
            </div>
            <Link href="#apply" className={buttonStyles({ variant: "primary", size: "lg" })}>Go to application</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
