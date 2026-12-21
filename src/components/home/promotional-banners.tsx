import Link from "next/link";
import { ArrowRight, Sparkles, TrendingUp, Clock3 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const banners = [
  {
    id: "new-arrivals",
    eyebrow: "Fresh picks",
    title: "New arrivals for your next build",
    description: "Explore recently added digital products from verified creators.",
    href: "/products?sort=newest",
    cta: "Shop new arrivals",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80",
    alt: "Laptop workspace representing new digital products",
    icon: Clock3,
    accent: "text-sky-200",
    badge: "border-sky-300/25 bg-sky-400/10 text-sky-100",
    overlay: "from-[#081223]/88 via-[#0b1a33]/58 to-[#0b1220]/20",
    ctaClass: "bg-white text-slate-900 hover:bg-slate-100",
    ring: "hover:border-sky-300/30",
  },
  {
    id: "best-sellers",
    eyebrow: "Popular now",
    title: "Best sellers people trust",
    description: "Discover top products ranked by real marketplace sales activity.",
    href: "/products?sort=best_selling",
    cta: "Shop best sellers",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    alt: "Analytics and growth visuals representing best sellers",
    icon: TrendingUp,
    accent: "text-emerald-200",
    badge: "border-emerald-300/25 bg-emerald-400/10 text-emerald-100",
    overlay: "from-[#071a16]/88 via-[#0b1f1a]/55 to-[#0b1220]/15",
    ctaClass: "border border-white/25 bg-white/5 text-white hover:bg-white/10 backdrop-blur-sm",
    ring: "hover:border-emerald-300/30",
  },
  {
    id: "ai-picks",
    eyebrow: "Curated for you",
    title: "Smart picks powered by AI",
    description: "Get product recommendations based on what you need, using PixelMart's AI assistant.",
    href: "/#ai-picks",
    cta: "Explore AI picks",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    alt: "Abstract AI technology visual representing smart recommendations",
    icon: Sparkles,
    accent: "text-violet-200",
    badge: "border-violet-300/25 bg-violet-400/10 text-violet-100",
    overlay: "from-[#120b24]/88 via-[#1a1233]/55 to-[#0b1220]/20",
    ctaClass: "bg-brand text-white hover:bg-brand-hover",
    ring: "hover:border-violet-300/30",
  },
] as const;

export function PromotionalBanners() {
  return (
    <section id="promotions" className="scroll-mt-20" aria-label="Promotional collections">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {banners.map((b) => {
          const Icon = b.icon;
          return (
            <Card
              key={b.id}
              className={cn(
                "group overflow-hidden border-border/80 bg-surface p-0 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm",
                b.ring
              )}
            >
              <Link href={b.href} className="relative flex min-h-[240px] flex-col justify-end sm:min-h-[260px]">
                <div className="absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.image}
                    alt={b.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className={cn("absolute inset-0 bg-gradient-to-r", b.overlay)} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                </div>

                <div className="relative flex h-full flex-col justify-between p-6">
                  <div className="flex items-start justify-between gap-3">
                    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]", b.badge)}>
                      {b.eyebrow}
                    </span>
                    <span className={cn("inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/20 backdrop-blur-sm", b.accent)}>
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="pt-10">
                    <h3 className="max-w-[280px] text-xl font-semibold tracking-tight text-white sm:text-[1.65rem] sm:leading-[1.15]">
                      {b.title}
                    </h3>
                    <p className="mt-2 max-w-[300px] text-sm leading-6 text-white/80">{b.description}</p>
                    <span className={cn("mt-5 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium transition-colors", b.ctaClass)}>
                      {b.cta}
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
