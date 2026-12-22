"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { HeroSearch } from "@/components/home/hero-search";

type SlideTheme = {
  panel: string;
  panelGlow: string;
  eyebrow: string;
  heading: string;
  body: string;
  primaryCta: string;
  secondaryCta: string;
  accentLine: string;
  imageFrame: string;
  imageOverlay: string;
  mobileOverlay: string;
  counter: string;
};

type Slide = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaText: string;
  ctaHref: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  theme: SlideTheme;
};

const SLIDES: Slide[] = [
  {
    id: "featured-products",
    eyebrow: "Featured Collection",
    title: "Premium digital products for modern creators",
    description:
      "Curated templates, assets, and tools built to help you launch with confidence.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Premium product arrangement on a clean desk",
    ctaText: "Shop Now",
    ctaHref: "/products",
    secondaryCtaText: "Browse categories",
    secondaryCtaHref: "/#categories",
    theme: {
      panel: "bg-[#0b1220]",
      panelGlow: "bg-[radial-gradient(ellipse_at_top_left,_rgba(59,130,246,0.18),_transparent_55%)]",
      eyebrow: "border-blue-300/20 bg-blue-400/10 text-blue-200",
      heading: "text-white",
      body: "text-slate-300",
      primaryCta: "bg-brand text-white hover:bg-brand-hover shadow-sm",
      secondaryCta: "border-white/25 bg-white/[0.08] text-white hover:bg-white/[0.14] hover:border-white/40",
      accentLine: "bg-blue-400/70",
      imageFrame: "border-white/10 bg-[#111827]",
      imageOverlay: "from-[#0b1220] via-[#0b1220]/10 to-transparent",
      mobileOverlay: "from-[#0b1220] via-[#0b1220]/90 to-[#0b1220]/72",
      counter: "text-blue-200/80",
    },
  },
  {
    id: "fashion-lifestyle",
    eyebrow: "Fashion & Lifestyle",
    title: "Style-led assets for standout brands",
    description:
      "Discover polished visuals and creative resources for fashion and lifestyle projects.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Fashion lifestyle shopping scene",
    ctaText: "Shop Collection",
    ctaHref: "/products",
    theme: {
      panel: "bg-[#1a1917]",
      panelGlow: "bg-[radial-gradient(ellipse_at_top_right,_rgba(245,245,244,0.10),_transparent_50%)]",
      eyebrow: "border-stone-300/20 bg-stone-200/10 text-stone-200",
      heading: "text-stone-50",
      body: "text-stone-300",
      primaryCta: "bg-stone-100 text-stone-900 hover:bg-white shadow-sm",
      secondaryCta: "border-white/25 bg-white/[0.08] text-stone-50 hover:bg-white/[0.14] hover:border-white/40",
      accentLine: "bg-stone-300/70",
      imageFrame: "border-white/10 bg-[#292524]",
      imageOverlay: "from-[#1a1917] via-[#1a1917]/10 to-transparent",
      mobileOverlay: "from-[#1a1917] via-[#1a1917]/90 to-[#1a1917]/72",
      counter: "text-stone-300/80",
    },
  },
  {
    id: "special-offers",
    eyebrow: "Special Offers",
    title: "Quality picks with real value",
    description:
      "Find discounted digital products from creators, with pricing you can trust.",
    image:
      "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Shopping bags representing special offers",
    ctaText: "View Offers",
    ctaHref: "/products?sort=newest",
    theme: {
      panel: "bg-[#160f24]",
      panelGlow: "bg-[radial-gradient(ellipse_at_bottom_left,_rgba(139,92,246,0.22),_transparent_55%)]",
      eyebrow: "border-violet-300/20 bg-violet-400/10 text-violet-200",
      heading: "text-white",
      body: "text-slate-300",
      primaryCta: "bg-violet-500 text-white hover:bg-violet-400 shadow-sm",
      secondaryCta: "border-white/25 bg-white/[0.08] text-white hover:bg-white/[0.14] hover:border-white/40",
      accentLine: "bg-violet-400/70",
      imageFrame: "border-violet-200/10 bg-[#1f1631]",
      imageOverlay: "from-[#160f24] via-[#160f24]/10 to-transparent",
      mobileOverlay: "from-[#160f24] via-[#160f24]/90 to-[#160f24]/72",
      counter: "text-violet-200/80",
    },
  },
  {
    id: "new-arrivals",
    eyebrow: "New Arrivals",
    title: "Fresh drops for your next idea",
    description:
      "Explore the latest digital products from PixelMart creators, ready when you are.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=80",
    imageAlt: "Creative workspace with laptop and digital tools",
    ctaText: "See New Arrivals",
    ctaHref: "/products?sort=newest",
    theme: {
      panel: "bg-[#0f172a]",
      panelGlow: "bg-[radial-gradient(ellipse_at_top_right,_rgba(20,184,166,0.14),_transparent_52%)]",
      eyebrow: "border-teal-300/20 bg-teal-400/10 text-teal-200",
      heading: "text-white",
      body: "text-slate-300",
      primaryCta: "bg-white text-slate-900 hover:bg-slate-100 shadow-sm",
      secondaryCta: "border-white/25 bg-white/[0.08] text-white hover:bg-white/[0.14] hover:border-white/40",
      accentLine: "bg-teal-400/70",
      imageFrame: "border-white/10 bg-[#111827]",
      imageOverlay: "from-[#0f172a] via-[#0f172a]/10 to-transparent",
      mobileOverlay: "from-[#0f172a] via-[#0f172a]/90 to-[#0f172a]/72",
      counter: "text-teal-200/80",
    },
  },
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef(0);
  const timerRef = useRef<number | null>(null);

  const count = SLIDES.length;
  const activeSlide = SLIDES[index] ?? SLIDES[0];

  const goTo = useCallback((nextIndex: number) => {
    setIndex(((nextIndex % count) + count) % count);
  }, [count]);
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    const onVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (paused || isTabHidden || reducedMotion) return;
    timerRef.current = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, 5000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [paused, isTabHidden, reducedMotion, count]);

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchDeltaX.current = 0;
  }
  function onTouchMove(e: React.TouchEvent) {
    if (touchStartX.current == null) return;
    touchDeltaX.current = (e.touches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
  }
  function onTouchEnd() {
    if (Math.abs(touchDeltaX.current) > 40) {
      if (touchDeltaX.current < 0) next();
      else prev();
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  }

  return (
    <section
      className="border-b border-border bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-inset"
      aria-label="Homepage promotions"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
        if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      }}
      tabIndex={0}
    >
      <div className="w-full">
        <div
          className={`relative flex min-h-[430px] flex-col overflow-hidden border-y border-white/[0.06] shadow-sm sm:h-[440px] sm:min-h-0 lg:h-[480px] ${activeSlide.theme.panel}`}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="relative min-h-0 flex-1">
            {SLIDES.map((slide, i) => {
              const active = i === index;
              return (
                <div
                  key={slide.id}
                  className={[
                    "absolute inset-0 transition-opacity ease-out",
                    reducedMotion ? "duration-0" : "duration-500",
                    active ? "opacity-100" : "pointer-events-none opacity-0",
                  ].join(" ")}
                  aria-hidden={!active}
                  aria-roledescription="slide"
                >
                  <div className={`absolute inset-0 ${slide.theme.panel}`} />
                  <div className={`pointer-events-none absolute inset-0 ${slide.theme.panelGlow}`} />

                  <div className="relative grid h-full grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                    {/* Left: content */}
                    <div className="relative z-10 flex items-center px-6 py-6 pb-10 sm:px-8 sm:py-8 sm:pb-10 lg:px-14 lg:py-10 lg:pb-12 xl:px-16">
                      <div className="max-w-[560px]">
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${slide.theme.eyebrow}`}>
                            {slide.eyebrow}
                          </span>
                          <span className={`hidden h-px w-10 sm:block ${slide.theme.accentLine}`} aria-hidden="true" />
                        </div>

                        <p className={`${slide.id === "featured-products" ? "hidden" : "mt-4 hidden text-[11px] font-semibold uppercase tracking-[0.22em] sm:block"} ${slide.id === "featured-products" ? "" : slide.theme.counter}`}>
                          PixelMart Collection
                        </p>

                        <h1 className={`mt-3 max-w-[540px] text-[2rem] font-semibold leading-[1.08] tracking-tight sm:text-[2.2rem] lg:text-[3.2rem] ${slide.theme.heading}`}>
                          {slide.title}
                        </h1>

                        <p className={`${slide.id === "featured-products" ? "mt-3" : "mt-4"} max-w-[460px] text-sm leading-7 sm:text-[15px] sm:leading-7 ${slide.theme.body}`}>
                          {slide.description}
                        </p>

                        <div className={`${slide.id === "featured-products" ? "mt-3 sm:mt-4" : "mt-4 sm:mt-5"} max-w-xl`}>
                          <HeroSearch
                            className="max-w-xl flex-col gap-2 min-[420px]:flex-row"
                            iconClassName="text-slate-300"
                            inputClassName="h-10 border-white/15 bg-white/10 pl-9 text-sm text-white placeholder:text-slate-300/80 backdrop-blur-sm focus-visible:ring-white/30 sm:h-11 sm:pl-10"
                            buttonClassName="h-10 shrink-0 px-4 text-sm bg-white text-slate-900 hover:bg-slate-100 sm:h-11 sm:px-5"
                          />
                        </div>

                        <div className={`${slide.id === "featured-products" ? "mt-3 sm:mt-4" : "mt-4 sm:mt-5"} flex flex-wrap items-center gap-3 sm:gap-4 pb-1`}>
                          <Link
                            href={slide.ctaHref}
                            className={`inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${slide.theme.primaryCta}`}
                          >
                            {slide.ctaText}
                            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                          </Link>
                          {slide.secondaryCtaText && slide.secondaryCtaHref ? (
                            <Link
                              href={slide.secondaryCtaHref}
                              className={`inline-flex h-11 items-center justify-center rounded-md border px-6 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 ${slide.theme.secondaryCta}`}
                            >
                              {slide.secondaryCtaText}
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Right: image (tablet + desktop) */}
                    <div className="relative hidden sm:block">
                      <div className={`absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r lg:w-24 ${slide.theme.imageOverlay}`} />
                      <div className={`absolute inset-y-5 right-5 left-0 overflow-hidden rounded-xl border shadow-xl lg:inset-y-7 lg:right-10 lg:rounded-2xl lg:shadow-2xl xl:right-14 ${slide.theme.imageFrame}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.image}
                          alt={slide.imageAlt}
                          className="h-full w-full object-cover object-center"
                          loading={i === 0 ? "eager" : "lazy"}
                          fetchPriority={i === 0 ? "high" : "auto"}
                          decoding="async"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                        <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 lg:rounded-2xl" />
                      </div>
                    </div>
                  </div>

                  {/* Mobile backdrop */}
                  <div className="pointer-events-none absolute inset-0 sm:hidden" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.image}
                      alt=""
                      className="h-full w-full object-cover opacity-[0.28]"
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-r ${slide.theme.mobileOverlay}`} />
                  </div>
                </div>
              );
            })}

            {/* Desktop/tablet controls */}
            <div className="pointer-events-none absolute inset-y-0 right-4 z-20 hidden items-center gap-2 sm:flex lg:right-6">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={prev}
                className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={next}
                className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="relative z-20 border-t border-white/10 bg-black/20 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4 px-6 py-3 sm:px-10 lg:px-14 xl:px-16">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2" aria-label="Slide pagination">
                  {SLIDES.map((slide, i) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Go to slide ${i + 1}: ${slide.eyebrow}`}
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => goTo(i)}
                      className={[
                        "h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                        i === index ? "w-8 bg-white" : "w-2 bg-white/30 hover:bg-white/55",
                      ].join(" ")}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <p className="text-[11px] font-medium tracking-[0.18em] text-white/60">
                  <span className="text-white">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mx-1.5 text-white/35">/</span>
                  <span>{String(count).padStart(2, "0")}</span>
                </p>
                <div className="flex items-center gap-1.5 sm:hidden">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={prev}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={next}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
