import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionHeading } from "@/components/ui/section-heading";

const categories = [
  {
    name: "UI Kits & Templates",
    description: "Polished interface kits and ready-to-build design systems.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="8" rx="1.5" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" />
        <rect x="13" y="13" width="8" height="8" rx="1.5" />
      </svg>
    ),
  },
  {
    name: "Illustrations & Icons",
    description: "Original visuals that bring products and brands to life.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.8l6.5-.9L12 3Z" />
      </svg>
    ),
  },
  {
    name: "Fonts & Typography",
    description: "Distinctive typefaces for clean, memorable digital work.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 20h6M7 20 12 4h2l5 16M9 14h6" />
      </svg>
    ),
  },
  {
    name: "Photos & Media",
    description: "High-quality media assets ready for creative projects.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="9.5" r="1.2" />
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 15-4.8-4.8a1 1 0 0 0-1.4 0L5 20" />
      </svg>
    ),
  },
  {
    name: "Developer Resources",
    description: "Code assets, scripts, and tools built to ship faster.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path strokeLinecap="round" strokeLinejoin="round" d="m8 9-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" />
      </svg>
    ),
  },
  {
    name: "Learning & Guides",
    description: "Practical resources to learn, plan, and deliver better work.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 4.5h9.5A2.5 2.5 0 0 1 17 7v12.5H7.5A2.5 2.5 0 0 1 5 17V4.5Z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 17a2.5 2.5 0 0 1 2.5-2.5H17" />
      </svg>
    ),
  },
];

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
      "Review product details, choose what fits your project, and complete your purchase through a secure flow.",
  },
  {
    number: "03",
    title: "Create and sell",
    description:
      "Creators can list digital products, reach the right audience, and grow their business on PixelMart.",
  },
];

const values = [
  {
    title: "Built for digital goods",
    description: "A marketplace experience designed around digital products, not generic listings.",
  },
  {
    title: "Professional by default",
    description: "Clean presentation, clear details, and a buying experience customers can trust.",
  },
  {
    title: "Creator-friendly",
    description: "A platform that gives sellers the space to showcase work and reach new buyers.",
  },
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-0"
        >
          <div className="absolute -top-24 right-[-6rem] h-72 w-72 rounded-full bg-[#dbeafe] blur-3xl opacity-70" />
          <div className="absolute bottom-[-4rem] left-[-4rem] h-64 w-64 rounded-full bg-[#e0f2fe] blur-3xl opacity-70" />
        </div>

        <div className="container-shell relative py-16 sm:py-20 lg:py-28">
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
                PixelMart connects creators and buyers in a trusted digital
                marketplace. Discover beautifully crafted assets, or turn your
                work into a product people love.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/#featured"
                  className={buttonStyles({ variant: "primary", size: "lg" })}
                >
                  Explore products
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-5 5 5-5 5" />
                  </svg>
                </Link>
                <Link
                  href="/#sell"
                  className={buttonStyles({ variant: "secondary", size: "lg" })}
                >
                  Become a seller
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-9" />
                    </svg>
                  </span>
                  Curated digital goods
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-9" />
                    </svg>
                  </span>
                  Secure checkout
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4 10-9" />
                    </svg>
                  </span>
                  Made for creators
                </div>
              </div>
            </div>

            {/* Hero visual panel */}
            <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
              <div className="rounded-2xl border border-border bg-white p-4 shadow-md sm:p-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-sm font-medium text-foreground">Marketplace preview</p>
                    <p className="mt-1 text-xs text-muted-2">A clean home for your digital catalog</p>
                  </div>
                  <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-muted">
                    Catalog
                  </span>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {[
                    { name: "Design assets", tone: "bg-[#eef2ff]", accent: "bg-[#6366f1]" },
                    { name: "Templates", tone: "bg-[#eff6ff]", accent: "bg-brand" },
                    { name: "Media packs", tone: "bg-[#f0fdfa]", accent: "bg-[#0f766e]" },
                    { name: "Dev resources", tone: "bg-[#fff7ed]", accent: "bg-[#ea580c]" },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="rounded-xl border border-border bg-surface p-4"
                    >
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
                  <p className="text-xs text-muted">
                    A focused experience for buying and selling digital products.
                  </p>
                  <span className="hidden text-xs font-medium text-brand sm:inline">PixelMart</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="border-b border-border bg-background" aria-label="Why PixelMart">
        <div className="container-shell py-10 sm:py-12">
          <div className="grid gap-8 md:grid-cols-3">
            {values.map((value) => (
              <div key={value.title} className="flex gap-4">
                <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-base font-semibold text-foreground">{value.title}</h2>
                  <p className="mt-1.5 text-sm leading-6 text-muted">{value.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="bg-surface py-16 sm:py-20 scroll-mt-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Categories"
            title="Find the right digital asset"
            description="Explore popular categories designed for designers, developers, and creators building great products."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <div
                key={category.name}
                className="group rounded-xl border border-border bg-background p-6 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-sm"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  {category.icon}
                </div>
                <h3 className="mt-5 text-base font-semibold text-foreground">
                  {category.name}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {category.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section id="featured" className="border-y border-border bg-background py-16 sm:py-20 scroll-mt-20">
        <div className="container-shell">
          <SectionHeading
            eyebrow="Featured products"
            title="Discover what creators are building"
            description="A curated selection of digital products will appear here as the marketplace catalog goes live."
            actions={
              <span className="inline-flex items-center rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-muted">
                Catalog coming soon
              </span>
            }
          />
          <div className="mt-10">
            <EmptyState
              title="No products to show yet"
              description="Featured listings will appear here once products are published to the PixelMart catalog. Check back soon to explore digital assets from creators."
              action={
                <Link
                  href="/#categories"
                  className={buttonStyles({ variant: "secondary", size: "md" })}
                >
                  Browse categories
                </Link>
              }
            />
          </div>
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
              <div
                key={step.number}
                className="relative rounded-xl border border-border bg-background p-7 shadow-xs"
              >
                <span className="inline-flex text-sm font-semibold tracking-wider text-brand">
                  {step.number}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-6 text-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seller CTA */}
      <section id="sell" className="bg-background py-16 sm:py-20 scroll-mt-20">
        <div className="container-shell">
          <div className="overflow-hidden rounded-2xl border border-[#1e293b] bg-surface-inverse px-6 py-10 text-on-inverse shadow-md sm:px-10 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold tracking-wide text-[#93c5fd] uppercase">
                For creators
              </p>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Turn your digital work into a business.
              </h2>
              <p className="mt-4 text-base leading-7 text-on-inverse-muted">
                PixelMart gives creators a professional place to showcase
                digital products, reach buyers, and grow with confidence. Seller
                tools and account setup will be available in the next phase.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
              <Link
                href="/register"
                className={buttonStyles({ variant: "primary", size: "lg" })}
              >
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

      {/* About / trust close */}
      <section id="about" className="border-t border-border bg-surface py-16 sm:py-20 scroll-mt-20">
        <div className="container-shell">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <SectionHeading
                eyebrow="Why PixelMart"
                title="A premium home for digital products"
                description="PixelMart is being built to make digital commerce feel trustworthy and effortless. From discovery to delivery, every detail is designed to support creators and buyers alike."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                {
                  title: "Clear product experience",
                  description: "Listings are structured to help buyers understand what they’re getting.",
                },
                {
                  title: "Trusted marketplace foundation",
                  description: "Built with secure flows and role-aware experiences in mind.",
                },
                {
                  title: "Designed to scale",
                  description: "A clean foundation ready for authentication, dashboards, and catalog growth.",
                },
                {
                  title: "Professional presentation",
                  description: "A polished interface that reflects the quality of your digital work.",
                },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-border bg-background p-5">
                  <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
