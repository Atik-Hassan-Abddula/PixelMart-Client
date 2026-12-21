"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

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
};

const SLIDES: Slide[] = [
  {
    id: "featured-products",
    eyebrow: "Featured Collection",
    title: "Premium digital products for modern creators",
    description:
      "Curated templates, assets, and tools built to help you launch with confidence.",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Premium product arrangement on a clean desk",
    ctaText: "Shop Now",
    ctaHref: "/products",
    secondaryCtaText: "Browse categories",
    secondaryCtaHref: "/#categories",
  },
  {
    id: "fashion-lifestyle",
    eyebrow: "Fashion & Lifestyle",
    title: "Style-led assets for standout brands",
    description:
      "Discover polished visuals and creative resources for fashion and lifestyle projects.",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Fashion lifestyle shopping scene",
    ctaText: "Shop Collection",
    ctaHref: "/products",
  },
  {
    id: "special-offers",
    eyebrow: "Special Offers",
    title: "Quality picks with real value",
    description:
      "Find discounted digital products from creators, with pricing you can trust.",
    image:
      "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Shopping bags representing special offers",
    ctaText: "View Offers",
    ctaHref: "/products?sort=newest",
  },
  {
    id: "new-arrivals",
    eyebrow: "New Arrivals",
    title: "Fresh drops for your next idea",
    description:
      "Explore the latest digital products from PixelMart creators, ready when you are.",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Creative workspace with laptop and digital tools",
    ctaText: "See New Arrivals",
    ctaHref: "/products?sort=newest",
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
      <div className="container-shell py-4 sm:py-5">
        <div
          className="relative flex h-[268px] flex-col overflow-hidden rounded-2xl border border-[#1e293b] bg-[#0b1220] shadow-sm sm:h-[310px] lg:h-[350px]"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          {/* Slides */}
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
                  <div className="grid h-full grid-cols-1 sm:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
                    {/* Left: content */}
                    <div className="relative z-10 flex items-center px-5 py-5 sm:px-8 sm:py-7 lg:px-10">
                      <div className="max-w-xl">
                        <p className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#93c5fd]">
                          {slide.eyebrow}
                        </p>
                        <h1 className="mt-3 max-w-[560px] text-2xl font-semibold tracking-tight text-white sm:text-3xl sm:leading-[1.15] lg:text-[2.5rem] lg:leading-[1.1]">
                          {slide.title}
                        </h1>
                        <p className="mt-3 max-w-[480px] text-sm leading-6 text-slate-300 sm:text-[15px]">
                          {slide.description}
                        </p>
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <Link
                            href={slide.ctaHref}
                            className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {slide.ctaText}
                            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                          </Link>
                          {slide.secondaryCtaText && slide.secondaryCtaHref ? (
                            <Link
                              href={slide.secondaryCtaHref}
                              className="hidden h-10 items-center justify-center rounded-md border border-white/15 bg-white/[0.03] px-5 text-sm font-medium text-slate-100 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
                            >
                              {slide.secondaryCtaText}
                            </Link>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Right: image panel */}
                    <div className="relative hidden sm:block">
                      <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220] via-[#0b1220]/20 to-transparent z-10" />
                      <div className="absolute inset-y-4 right-4 left-0 overflow-hidden rounded-xl border border-white/10 bg-[#111827] lg:inset-y-5 lg:right-5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.image}
                          alt={slide.imageAlt}
                          className="h-full w-full object-cover"
                          loading={i === 0 ? "eager" : "lazy"}
                          fetchPriority={i === 0 ? "high" : "auto"}
                          decoding="async"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/35 via-transparent to-transparent" />
                      </div>
                    </div>
                  </div>

                  {/* Mobile image backdrop (subtle, keeps compact height) */}
                  <div className="pointer-events-none absolute inset-0 sm:hidden" aria-hidden="true">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.image}
                      alt=""
                      className="h-full w-full object-cover opacity-[0.22]"
                      loading={i === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220] via-[#0b1220]/92 to-[#0b1220]/75" />
                  </div>
                </div>
              );
            })}
            {/* Desktop controls */}
            <div className="pointer-events-none absolute inset-y-0 right-3 z-20 hidden items-center gap-2 sm:flex sm:right-4 lg:right-5">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={prev}
                className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next slide"
                onClick={next}
                className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Bottom bar: dots + counter + mobile arrows */}
          <div className="relative z-20 border-t border-white/10 bg-[#0b1220]/85 backdrop-blur-sm">
            <div className="flex items-center justify-between gap-4 px-5 py-2.5 sm:px-8 lg:px-10">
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
                      i === index ? "w-7 bg-white" : "w-2 bg-white/35 hover:bg-white/60",
                    ].join(" ")}
                  />
                ))}
              </div>

              <div className="flex items-center gap-3">
                <p className="text-[11px] font-medium tracking-wide text-slate-400">
                  <span className="text-white">{String(index + 1).padStart(2, "0")}</span>
                  <span className="mx-1 text-slate-500">/</span>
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

