import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { HeroSearch } from "@/components/home/hero-search";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { HomeCategories } from "@/components/home/home-categories";
import { FeaturedAndRecentProducts } from "@/components/home/home-products";
import { TrendingProducts } from "@/components/home/trending-products";
import { FeaturedCreators } from "@/components/home/featured-creators";
import { HomeReviews } from "@/components/home/home-reviews";
import { AiRecommendations } from "@/components/home/ai-recommendations";
import { SpecialOffers } from "@/components/home/special-offers";
import { PromotionalBanners } from "@/components/home/promotional-banners";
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
      {/* Hero Carousel */}
      <HeroCarousel />

      {/* Search / value strip */}
      <section className="border-b border-border bg-surface" aria-label="Search products">
        <div className="container-shell py-6 sm:py-7">
          <div className="mx-auto max-w-3xl">
            <p className="mb-3 text-center text-sm font-medium text-muted">Find the right digital product for your next project</p>
            <HeroSearch />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-2 sm:text-sm">
              {["Curated digital goods", "Secure checkout", "Made for creators"].map((item) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-9" />
                    </svg>
                  </span>
                  <span>{item}</span>
                </div>
              ))}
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
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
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
      <section id="categories" className="bg-surface py-14 sm:py-16 scroll-mt-20">
        <div className="container-shell">
          <Reveal>
            <SectionHeading
              eyebrow="Categories"
              title="Find the right digital asset"
              description="Browse real marketplace categories and jump straight to products that fit your project."
            />
          </Reveal>
          <div className="mt-8">
            <HomeCategories />
          </div>
        </div>
      </section>

      {/* Promotional Banners */}
      <section className="border-y border-border bg-background py-10 sm:py-12">
        <div className="container-shell">
          <Reveal>
            <PromotionalBanners />
          </Reveal>
        </div>
      </section>

      {/* Special Offers */}
      <section className="bg-surface py-14 sm:py-16">
        <div className="container-shell">
          <Reveal>
            <SpecialOffers />
          </Reveal>
        </div>
      </section>

      {/* AI Recommendations */}
      <section id="ai-picks" className="border-y border-border bg-background py-14 sm:py-16 scroll-mt-20" aria-label="AI product recommendations">
        <div className="container-shell">
          <Reveal>
            <AiRecommendations />
          </Reveal>
        </div>
      </section>

      {/* Featured + Recently Added */}
      <section className="border-y border-border bg-background py-14 sm:py-16">
        <div className="container-shell">
          <Reveal>
            <FeaturedAndRecentProducts />
          </Reveal>
        </div>
      </section>

      {/* Trending */}
      <section className="bg-surface py-14 sm:py-16">
        <div className="container-shell">
          <Reveal>
            <TrendingProducts />
          </Reveal>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="border-y border-border bg-background py-14 sm:py-16">
        <div className="container-shell">
          <Reveal>
            <FeaturedCreators />
          </Reveal>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-surface py-14 sm:py-16 scroll-mt-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow="How it works"
            title="A marketplace that feels simple"
            description="PixelMart makes it easy to find the right digital product â€” and just as easy for creators to start selling."
            align="center"
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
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
      <section className="border-y border-border bg-background py-14 sm:py-16">
        <div className="container-shell">
          <Reveal>
            <HomeReviews />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-surface py-14 sm:py-16 scroll-mt-20" aria-label="Frequently asked questions">
        <div className="container-shell">
          <Reveal>
            <HomeFaq />
          </Reveal>
        </div>
      </section>

      {/* Seller CTA */}
      <section id="sell" className="bg-surface py-14 sm:py-16 scroll-mt-20">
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




