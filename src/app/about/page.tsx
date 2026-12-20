import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Compass, Download, ShieldCheck, Store, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "About",
  description: "Learn what PixelMart is, how the marketplace works, and how buyers and sellers use the platform.",
};

const buyerPoints = [
  "Browse approved digital products with clear pricing and product details.",
  "Search and filter the catalog to find assets that fit your project.",
  "Purchase through a secure checkout flow and access eligible downloads from your account.",
];

const sellerPoints = [
  "Apply to become a seller through the existing seller application flow.",
  "Create and manage digital product listings for admin review.",
  "Track orders and earnings from the seller dashboard after approval.",
];

const values = [
  { title: "Trust & clarity", description: "Product pages show key details like pricing, category, seller, and review information so buyers can make informed decisions.", icon: ShieldCheck },
  { title: "Quality-focused catalog", description: "Products are reviewed through an admin approval workflow before they appear in the public marketplace.", icon: BadgeCheck },
  { title: "Creator opportunity", description: "PixelMart gives creators a dedicated place to publish digital products and reach buyers.", icon: Store },
  { title: "Simple digital delivery", description: "Eligible paid purchases can be downloaded from the buyer account area through authorized access checks.", icon: Download },
];

export default function AboutPage() {
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface">
        <div className="container-shell py-14 sm:py-18">
          <div className="max-w-3xl">
            <Badge tone="brand" className="mb-5">About PixelMart</Badge>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
              A digital marketplace built for creators and buyers.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted sm:text-lg">
              PixelMart is a web marketplace for digital products. It helps buyers discover useful digital assets and gives creators a structured way to list, sell, and manage their work.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/products" className={buttonStyles({ variant: "primary", size: "lg" })}>Explore products</Link>
              <Link href="/become-a-seller" className={buttonStyles({ variant: "secondary", size: "lg" })}>Become a seller</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell py-14 sm:py-16">
        <SectionHeading
          eyebrow="Our purpose"
          title="Make digital commerce clear and practical"
          description="PixelMart focuses on a straightforward marketplace experience: discover products, purchase securely, and manage digital products with role-based tools."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Card className="border-border/80">
            <CardContent className="p-6 sm:p-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand"><Compass className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="mt-4 text-xl font-semibold text-foreground">For buyers</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Buyers can explore the catalog and purchase digital products with a clear order and download flow.</p>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                {buyerPoints.map((point) => (
                  <li key={point} className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" /><span>{point}</span></li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card className="border-border/80">
            <CardContent className="p-6 sm:p-7">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand"><Users className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="mt-4 text-xl font-semibold text-foreground">For sellers</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Sellers can apply, publish products for review, and manage sales activity from their dashboard.</p>
              <ul className="mt-5 space-y-3 text-sm text-muted">
                {sellerPoints.map((point) => (
                  <li key={point} className="flex gap-3"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" /><span>{point}</span></li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-y border-border bg-surface-muted/30">
        <div className="container-shell py-14 sm:py-16">
          <SectionHeading
            eyebrow="How it works"
            title="A simple marketplace flow"
            description="PixelMart connects product discovery, secure checkout, and account-based management in one place."
            align="center"
          />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { step: "01", title: "Discover", text: "Browse approved digital products by category, search, and product details." },
              { step: "02", title: "Purchase", text: "Complete checkout and track orders from your buyer dashboard." },
              { step: "03", title: "Sell & manage", text: "Approved sellers manage listings, orders, and earnings with role-based tools." },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-border bg-surface p-6 shadow-xs">
                <p className="text-sm font-semibold tracking-wide text-brand">{item.step}</p>
                <h3 className="mt-3 text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell py-14 sm:py-16">
        <SectionHeading
          eyebrow="What we value"
          title="Built around trust and usable digital commerce"
          description="The platform is designed to keep product information, access, and marketplace actions clear for every role."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {values.map((item) => {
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

      <section className="border-t border-border bg-surface">
        <div className="container-shell py-14 sm:py-16">
          <div className="rounded-2xl border border-border bg-background p-8 sm:p-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-brand">Get started</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Explore the marketplace or start selling.</h2>
              <p className="mt-3 text-sm leading-7 text-muted sm:text-base">Find digital products from creators, or apply as a seller and publish your own products through the PixelMart seller workflow.</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href="/products" className={buttonStyles({ variant: "primary" })}>Browse products</Link>
                <Link href="/become-a-seller" className={buttonStyles({ variant: "outline" })}>Learn about selling</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
