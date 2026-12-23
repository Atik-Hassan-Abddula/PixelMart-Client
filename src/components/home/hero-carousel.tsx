"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Bot, ChevronLeft, ChevronRight } from "lucide-react";
import { useAiChatPanel } from "@/components/ai/ai-chat-provider";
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
    id: "electronics-essentials",
    eyebrow: "Electronics",
    title: "Smart electronics for everyday life",
    description:
      "Discover quality electronics and digital essentials from trusted sellers, all in one marketplace.",
    image:
      "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Laptop, phone, and modern electronics arranged on a desk",
    ctaText: "Shop Electronics",
    ctaHref: "/products?search=electronics",
    secondaryCtaText: "Browse categories",
    secondaryCtaHref: "/#categories",
    theme: {
      panel: "bg-[#0b1220]",
      panelGlow: "bg-[radial-gradient(ellipse_at_top_left,_rgba(59,130,246,0.20),_transparent_55%)]",
      eyebrow: "border-blue-300/20 bg-blue-400/10 text-blue-200",
      heading: "text-white",
      body: "text-slate-300",
      primaryCta: "bg-brand text-white hover:bg-brand-hover shadow-sm",
      secondaryCta: "border-white/25 bg-white/[0.08] text-white hover:bg-white/[0.14] hover:border-white/40",
      accentLine: "bg-blue-400/70",
      imageFrame: "border-white/10 bg-[#111827]",
      imageOverlay: "from-[#0b1220] via-[#0b1220]/10 to-transparent",
      mobileOverlay: "from-[#0b1220] via-[#0b1220]/88 to-[#0b1220]/68",
      counter: "text-blue-200/80",
    },
  },
  {
    id: "fashion-style",
    eyebrow: "Fashion",
    title: "Style picks that stand out",
    description:
      "Explore fashion-forward products and lifestyle looks curated for modern shoppers.",
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Fashion clothing collection displayed on a rack",
    ctaText: "Shop Fashion",
    ctaHref: "/products?search=fashion",
    secondaryCtaText: "View all products",
    secondaryCtaHref: "/products",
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
      mobileOverlay: "from-[#1a1917] via-[#1a1917]/88 to-[#1a1917]/68",
      counter: "text-stone-300/80",
    },
  },
  {
    id: "gadgets-gear",
    eyebrow: "Gadgets",
    title: "Gadgets that power your day",
    description:
      "From audio gear to smart accessories, find gadgets that fit the way you work and live.",
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Premium headphones representing modern gadget products",
    ctaText: "Shop Gadgets",
    ctaHref: "/products?search=gadgets",
    secondaryCtaText: "See new arrivals",
    secondaryCtaHref: "/products?sort=newest",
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
      mobileOverlay: "from-[#160f24] via-[#160f24]/88 to-[#160f24]/68",
      counter: "text-violet-200/80",
    },
  },
  {
    id: "home-living",
    eyebrow: "Home & Living",
    title: "Make your space feel like home",
    description:
      "Shop home and living essentials that bring comfort, style, and personality to every room.",
    image:
      "https://images.unsplash.com/photo-1484101403633-562f891dc89a?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Bright modern living room with home decor and furniture",
    ctaText: "Shop Home & Living",
    ctaHref: "/products?search=home",
    secondaryCtaText: "Browse categories",
    secondaryCtaHref: "/#categories",
    theme: {
      panel: "bg-[#14211a]",
      panelGlow: "bg-[radial-gradient(ellipse_at_top_right,_rgba(74,222,128,0.12),_transparent_52%)]",
      eyebrow: "border-emerald-300/20 bg-emerald-400/10 text-emerald-200",
      heading: "text-white",
      body: "text-slate-300",
      primaryCta: "bg-emerald-500 text-white hover:bg-emerald-400 shadow-sm",
      secondaryCta: "border-white/25 bg-white/[0.08] text-white hover:bg-white/[0.14] hover:border-white/40",
      accentLine: "bg-emerald-400/70",
      imageFrame: "border-white/10 bg-[#1a2a22]",
      imageOverlay: "from-[#14211a] via-[#14211a]/10 to-transparent",
      mobileOverlay: "from-[#14211a] via-[#14211a]/88 to-[#14211a]/68",
      counter: "text-emerald-200/80",
    },
  },
  {
    id: "lifestyle-products",
    eyebrow: "Lifestyle",
    title: "Lifestyle products for every moment",
    description:
      "Find everyday lifestyle picks designed to match your taste, from essentials to inspiration.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1600&q=80",
    imageAlt: "Minimal lifestyle product watch on a clean surface",
    ctaText: "Shop Lifestyle",
    ctaHref: "/products?search=lifestyle",
    secondaryCtaText: "Explore marketplace",
    secondaryCtaHref: "/products",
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
      mobileOverlay: "from-[#0f172a] via-[#0f172a]/88 to-[#0f172a]/68",
      counter: "text-teal-200/80",
    },
  },
];

export function HeroCarousel() {
  const { openChat } = useAiChatPanel();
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
      aria-label="PixelMart featured category promotions"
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
          className={`relative flex min-h-[560px] flex-col overflow-hidden border-y border-white/[0.06] shadow-sm min-[420px]:min-h-[520px] sm:min-h-[460px] lg:min-h-[520px] ${activeSlide.theme.panel}`}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="relative grid min-h-0 flex-1">
            {SLIDES.map((slide, i) => {
              const active = i === index;
              return (
                <div
                  key={slide.id}
                  className={[
                    "col-start-1 row-start-1 transition-opacity ease-out",
                    reducedMotion ? "duration-0" : "duration-500",
                    active ? "opacity-100" : "pointer-events-none opacity-0",
                  ].join(" ")}
                  aria-hidden={!active}
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}: ${slide.eyebrow}`}
                >
                  <div className={`absolute inset-0 ${slide.theme.panel}`} />
                  <div className={`pointer-events-none absolute inset-0 ${slide.theme.panelGlow}`} />

                  <div className="relative grid h-full grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
                    {/* Left: content */}
                    <div className="relative z-10 flex items-center px-4 py-6 pb-10 min-[420px]:px-5 sm:px-8 sm:py-8 sm:pb-12 lg:px-14 lg:py-10 lg:pb-14 xl:px-16">
                      <div className="w-full max-w-[560px]">
                        <div className="flex items-center gap-3">
                          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${slide.theme.eyebrow}`}>
                            {slide.eyebrow}
                          </span>
                          <span className={`hidden h-px w-10 sm:block ${slide.theme.accentLine}`} aria-hidden="true" />
                        </div>

                        <p className={`mt-3 hidden text-[11px] font-semibold uppercase tracking-[0.22em] sm:mt-4 sm:block ${slide.theme.counter}`}>
                          PixelMart Marketplace
                        </p>

                        <h1 className={`mt-3 max-w-[540px] text-[1.7rem] font-semibold leading-[1.12] tracking-tight min-[420px]:text-[2rem] sm:text-[2.2rem] lg:text-[3.15rem] ${slide.theme.heading}`}>
                          {slide.title}
                        </h1>

                        <p className={`mt-3 max-w-[460px] text-sm leading-6 sm:mt-4 sm:text-[15px] sm:leading-7 ${slide.theme.body}`}>
                          {slide.description}
                        </p>

                        <div className="mt-4 max-w-xl sm:mt-5">
                          <HeroSearch
                            className="max-w-xl flex-col gap-2 min-[420px]:flex-row"
                            iconClassName="text-slate-300"
                            inputClassName="h-10 border-white/15 bg-white/10 pl-9 text-sm text-white placeholder:text-slate-300/80 backdrop-blur-sm focus-visible:ring-white/30 sm:h-11 sm:pl-10"
                            buttonClassName="h-10 w-full shrink-0 px-4 text-sm bg-white text-slate-900 hover:bg-slate-100 min-[420px]:w-auto sm:h-11 sm:px-5"
                          />
                        </div>

                        <div className="mt-4 flex flex-col gap-3 pb-1 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center sm:mt-5 sm:gap-4">
                          <Link
                            href={slide.ctaHref}
                            className={`inline-flex h-11 w-full items-center justify-center rounded-md px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 min-[420px]:w-auto sm:px-6 ${slide.theme.primaryCta}`}
                          >
                            {slide.ctaText}
                            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                          </Link>
                          {slide.secondaryCtaText && slide.secondaryCtaHref ? (
                            <Link
                              href={slide.secondaryCtaHref}
                              className={`inline-flex h-11 w-full items-center justify-center rounded-md border px-5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 min-[420px]:w-auto sm:px-6 ${slide.theme.secondaryCta}`}
                            >
                              {slide.secondaryCtaText}
                            </Link>
                          ) : null}
                          <button
                            type="button"
                            onClick={openChat}
                            className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-white/20 bg-white/[0.06] px-4 text-sm font-medium text-white/95 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/[0.12] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 min-[420px]:w-auto sm:px-5"
                            aria-label="Open PixelMart AI assistant"
                            aria-haspopup="dialog"
                          >
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand/90 text-white shadow-sm ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105">
                              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span>Ask AI</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Right: image (tablet + desktop) */}
                    <div className="relative hidden min-h-[280px] sm:block">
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
                          draggable={false}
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
                      className="h-full w-full object-cover opacity-[0.24]"
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-r ${slide.theme.mobileOverlay}`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                  </div>
                </div>
              );
            })}

            {/* Desktop/tablet controls */}
            <div className="pointer-events-none absolute bottom-4 right-4 z-20 hidden items-center gap-2 sm:flex lg:bottom-6 lg:right-6">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={prev}
                className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={next}
                className="pointer-events-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/20 text-white backdrop-blur-sm transition hover:bg-black/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="relative z-20 border-t border-white/10 bg-black/20 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-14 xl:px-16">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1 sm:gap-2" aria-label="Slide pagination">
                  {SLIDES.map((slide, i) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Go to slide ${i + 1}: ${slide.eyebrow}`}
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => goTo(i)}
                      className="group inline-flex h-8 w-6 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white min-[360px]:w-7 sm:h-8 sm:w-auto sm:px-0.5"
                    >
                      <span
                        className={[
                          "block h-2 rounded-full transition-all",
                          i === index ? "w-5 bg-white min-[360px]:w-6 sm:w-8" : "w-2 bg-white/30 group-hover:bg-white/55",
                        ].join(" ")}
                      />
                    </button>
                  ))}
                </div>
                <p className="sr-only" aria-live="polite">
                  {`Slide ${index + 1} of ${count}: ${activeSlide.eyebrow}`}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <p className="hidden text-[11px] font-medium tracking-[0.18em] text-white/60 min-[360px]:block" aria-hidden="true">
                  <span className="text-white">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mx-1.5 text-white/35">/</span>
                  <span>{String(count).padStart(2, "0")}</span>
                </p>
                <div className="flex items-center gap-1.5 sm:hidden">
                  <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={prev}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next slide"
                    onClick={next}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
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
