import Link from "next/link";
import { ArrowRight } from "lucide-react";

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
  },
];

export function PromotionalBanners() {
  return (
    <section id="promotions" className="scroll-mt-20" aria-label="Promotional collections">
      <div className="grid gap-5 lg:grid-cols-2">
        {banners.map((b) => (
          <Link
            key={b.id}
            href={b.href}
            className="group relative overflow-hidden rounded-2xl border border-border bg-surface shadow-xs"
          >
            <div className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.image} alt={b.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220]/80 via-[#0b1220]/55 to-[#0b1220]/15" />
            </div>
            <div className="relative flex min-h-[220px] flex-col justify-end p-6 sm:min-h-[260px] sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/80">{b.eyebrow}</p>
              <h3 className="mt-2 max-w-sm text-2xl font-semibold tracking-tight text-white">{b.title}</h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-white/80">{b.description}</p>
              <span className="mt-4 inline-flex items-center text-sm font-medium text-white">
                {b.cta}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
