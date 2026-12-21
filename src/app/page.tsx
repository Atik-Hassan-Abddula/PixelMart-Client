import { BecomeSellerHomeCta } from "@/components/seller/become-seller-home-cta";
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
import { ShieldCheck, Download, Users, BadgeCheck, Search, ShoppingBag, CreditCard } from "lucide-react";

const howItWorksSteps = [
  { number: "01", title: "Explore Products", description: "Browse digital products from creators across categories and find the right fit for your project.", icon: Search },
  { number: "02", title: "Choose Your Product", description: "Review product details, pricing, and ratings, then save it to your wishlist or add it to cart.", icon: ShoppingBag },
  { number: "03", title: "Purchase Securely", description: "Complete checkout through the secure payment flow and get your order confirmed.", icon: CreditCard },
  { number: "04", title: "Download Your Product", description: "Access your purchased digital product from your account after a successful purchase.", icon: Download },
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
      <section id="categories" className="bg-surface py-12 sm:py-14 scroll-mt-20">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-12">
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

      {/* How PixelMart Works */}
      <section id="how-it-works" className="bg-surface py-14 sm:py-16 scroll-mt-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow="How it works"
            title="How PixelMart Works"
            description="A simple flow from discovery to download — built for real digital product purchases."
            align="center"
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {howItWorksSteps.map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.number} className="relative rounded-xl border border-border bg-background p-6 shadow-xs">
                  <div className="flex items-start justify-between gap-4">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-sm font-semibold tracking-wider text-brand">{step.number}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{step.description}</p>
                </div>
              );
            })}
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

      {/* Become a Seller */}
      <section id="sell" className="bg-surface py-14 sm:py-16 scroll-mt-20">
        <div className="container-shell">
          <div className="overflow-hidden rounded-2xl border border-[#1e293b] bg-surface-inverse shadow-md">
            <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
              <div className="px-6 py-10 sm:px-10 sm:py-12">
                <p className="text-sm font-semibold tracking-wide text-[#93c5fd] uppercase">For creators</p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Turn Your Creativity Into Income
                </h2>
                <p className="mt-4 max-w-xl text-base leading-7 text-on-inverse-muted">
                  Share your digital products with customers and grow your business on PixelMart.
                </p>
                <BecomeSellerHomeCta />
                <p className="mt-4 text-xs leading-5 text-slate-400">
                  Seller access uses the existing application and review flow.
                </p>
              </div>
              <div className="relative min-h-[220px] border-t border-[#1e293b] lg:min-h-full lg:border-l lg:border-t-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80"
                  alt="Creators collaborating on digital work"
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220]/70 via-[#0b1220]/25 to-transparent lg:from-[#0b1220]/40" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-background py-14 sm:py-16 scroll-mt-20" aria-label="Frequently asked questions">
        <div className="container-shell">
          <Reveal>
            <HomeFaq />
          </Reveal>
        </div>
      </section>
    </>
  );
}
