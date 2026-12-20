import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { HeroSearch } from "@/components/home/hero-search";
import { HomeCategories } from "@/components/home/home-categories";
import { FeaturedAndRecentProducts } from "@/components/home/home-products";
import { TrendingProducts } from "@/components/home/trending-products";
import { FeaturedCreators } from "@/components/home/featured-creators";
import { HomeReviews } from "@/components/home/home-reviews";
import { AiRecommendations } from "@/components/home/ai-recommendations";
import { HomeFaq } from "@/components/home/home-faq";
import { Reveal } from "@/components/ui/reveal";
import { ShieldCheck, Download, Users, BadgeCheck } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Discover quality products",
    description:
      "Browse a curated marketplace of digital goods made by independent creators and professionals.",
  },
  {
    number: "02",
    title: "Purchase with confidence",
    description:
      "Review real product details, ratings, and pricing before you buy through a secure checkout flow.",
  },
  {
    number: "03",
    title: "Create and sell",
    description:
      "Creators can list digital products, reach the right audience, and grow their business on PixelMart.",
  },
];

const whyChoose = [
  {
    title: "Secure purchases",
    description: "Payments and order access are handled through trusted, verified marketplace flows.",
    icon: ShieldCheck,
  },
  {
    title: "Instant digital downloads",
    description: "Buy once and access your digital files quickly after a successful purchase.",
    icon: Download,
  },
  {
    title: "Creator-friendly selling",
    description: "A professional space for creators to publish products and reach ready-to-buy customers.",
    icon: Users,
  },
  {
    title: "Transparent product info",
    description: "Clear pricing, categories, ratings, and seller details help you buy with confidence.",
    icon: BadgeCheck,
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0">
          <div className="absolute -top-24 right-[-6rem] h-72 w-72 rounded-full bg-[#dbeafe] blur-3xl opacity-70" />
          <div className="absolute bottom-[-4rem] left-[-4rem] h-64 w-64 rounded-full bg-[#e0f2fe] blur-3xl opacity-70" />
        </div>

        <div className="container-shell relative py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="max-w-2xl">
              <Badge tone="brand" className="mb-6">
                The marketplace for digital creators
              </Badge>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                Premium digital products,{" "}
                <span className="text-brand">built to inspire.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
                PixelMart connects creators and buyers in a trusted digital marketplace.
                Discover quality assets, templates, and tools — or turn your work into
                products people love.
              </p>

              <HeroSearch />

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/products" className={buttonStyles({ variant: "primary", size: "lg" })}>
                  Explore products
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-5 5 5-5 5" />
                  </svg>
                </Link>
                <Link href="/register" className={buttonStyles({ variant: "secondary", size: "lg" })}>
                  Become a seller
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
                {["Curated digital goods", "Secure checkout", "Made for creators"].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-9" />
                      </svg>
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>

            {/* Visual panel */}
            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="rounded-2xl border border-border bg-white p-4 shadow-md sm:p-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Marketplace preview</p>
                    <p className="mt-1 text-xs text-muted-2">A clean home for your digital catalog</p>
                  </div>
                  <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted">Catalog</span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {[
                    { name: "Design assets", tone: "bg-[#eef2ff]", accent: "bg-[#6366f1]" },
                    { name: "Templates", tone: "bg-[#eff6ff]", accent: "bg-brand" },
                    { name: "Media packs", tone: "bg-[#f0fdfa]", accent: "bg-[#0f766e]" },
                    { name: "Dev resources", tone: "bg-[#fff7ed]", accent: "bg-[#ea580c]" },
                  ].map((item) => (
                    <div key={item.name} className="rounded-xl border border-border bg-surface p-4">
                      <div className={`mb-4 flex h-24 items-center justify-center rounded-lg ${item.tone}`}>
                        <div className={`h-10 w-10 rounded-lg ${item.accent} opacity-90`} />
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-foreground">{item.name}</p>
                        <span className="text-xs text-muted-2">Digital</span>
                      </div>
                      <div className="mt-3 h-2 w-2/3 rounded-full bg-surface-muted" />
                      <div className="mt-2 h-2 w-1/2 rounded-full bg-surface-muted" />
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between rounded-lg bg-surface-muted px-4 py-3">
                  <p className="text-xs text-muted">Find real products, real creators, and real reviews.</p>
                  <span className="hidden text-xs font-medium text-brand sm:inline">PixelMart</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose PixelMart */}
      <section className="border-b border-border bg-background" aria-label="Why choose PixelMart">
        <div className="container-shell py-12 sm:py-14">
          <Reveal>
            <SectionHeading
              eyebrow="Why choose PixelMart"
              title="Built for trust, speed, and creators"
              description="Everything you need to buy and sell digital products with confidence."
              align="center"
            />
          </Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChoose.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delayMs={i * 60}>
                  <div className="h-full rounded-xl border border-border bg-surface p-6 shadow-xs">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="bg-surface py-16 sm:py-20 scroll-mt-20">
        <div className="container-shell">
          <Reveal>
            <SectionHeading
              eyebrow="Categories"
              title="Find the right digital asset"
              description="Browse real marketplace categories and jump straight to products that fit your project."
            />
          </Reveal>
          <div className="mt-10">
            <HomeCategories />
          </div>
        </div>
      </section>

      {/* AI Recommendations */}
      <section id="ai-picks" className="border-y border-border bg-background py-16 sm:py-20 scroll-mt-20" aria-label="AI product recommendations">
        <div className="container-shell">
          <Reveal>
            <AiRecommendations />
          </Reveal>
        </div>
      </section>

      {/* Featured + Recently Added */}
      <section className="border-y border-border bg-background py-16 sm:py-20">
        <div className="container-shell">
          <Reveal>
            <FeaturedAndRecentProducts />
          </Reveal>
        </div>
      </section>

      {/* Trending */}
      <section className="bg-surface py-16 sm:py-20">
        <div className="container-shell">
          <Reveal>
            <TrendingProducts />
          </Reveal>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="border-y border-border bg-background py-16 sm:py-20">
        <div className="container-shell">
          <Reveal>
            <FeaturedCreators />
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-surface py-16 sm:py-20 scroll-mt-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow="How it works"
            title="A marketplace that feels simple"
            description="PixelMart makes it easy to find the right digital product — and just as easy for creators to start selling."
            align="center"
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {steps.map((step) => (
              <div key={step.number} className="relative rounded-xl border border-border bg-background p-7 shadow-xs">
                <span className="inline-flex text-sm font-semibold tracking-wider text-brand">{step.number}</span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="border-y border-border bg-background py-16 sm:py-20">
        <div className="container-shell">
          <Reveal>
            <HomeReviews />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-surface py-16 sm:py-20 scroll-mt-20" aria-label="Frequently asked questions">
        <div className="container-shell">
          <Reveal>
            <HomeFaq />
          </Reveal>
        </div>
      </section>

      {/* Seller CTA */}
      <section id="sell" className="bg-surface py-16 sm:py-20 scroll-mt-20">
        <div className="container-shell">
          <div className="overflow-hidden rounded-2xl border border-[#1e293b] bg-surface-inverse px-6 py-10 text-on-inverse shadow-md sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-wide text-[#93c5fd] uppercase">For creators</p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Turn your digital work into a business.
              </h2>
              <p className="mt-4 text-base leading-7 text-on-inverse-muted">
                PixelMart gives creators a professional place to showcase digital products,
                reach buyers, and grow with confidence. Start by creating your account and
                applying through the existing seller flow.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
              <Link href="/register" className={buttonStyles({ variant: "primary", size: "lg" })}>
                Create a seller account
              </Link>
              <Link
                href="/#how-it-works"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#334155] px-6 text-sm font-medium text-white transition-colors hover:bg-[#162033] sm:text-base"
              >
                Learn how it works
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
