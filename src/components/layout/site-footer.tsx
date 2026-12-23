import Link from "next/link";

const footerGroups = [
  {
    title: "Marketplace",
    links: [
      { label: "Explore products", href: "/products" },
      { label: "Categories", href: "/#categories" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Become a seller", href: "/become-a-seller" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/register" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
    ],
  },
];

export function SiteFooter() {
  const year = 2026;

  return (
    <footer className="border-t border-slate-200 bg-slate-100 text-slate-700 dark:border-[#24324a] dark:bg-[#121b2d] dark:text-slate-300">
      <div className="container-shell pb-24 pt-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="min-w-0 lg:col-span-4">
            <Link href="/" className="inline-flex max-w-full items-center gap-2.5">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand text-sm font-bold tracking-tight text-white">
                PM
              </span>
              <span className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                PixelMart
              </span>
            </Link>
            <p className="mt-4 max-w-md break-words text-sm leading-6 text-slate-600 dark:text-slate-400 lg:max-w-sm">
              A professional digital marketplace for creators and buyers.
              Discover quality digital products, sell with confidence, and grow
              in a trusted environment.
            </p>
            <div className="mt-6 inline-flex max-w-full items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-[#34465f] dark:bg-[#18263c] dark:text-slate-300">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500 dark:bg-emerald-400"
                aria-hidden="true"
              />
              <span className="min-w-0 break-words">Built for digital creators</span>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-8 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:col-span-8">
            {footerGroups.map((group) => (
              <div key={group.title} className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {group.title}
                </h3>
                <ul className="mt-3 space-y-1 sm:mt-4 sm:space-y-2 lg:space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 max-w-full items-center rounded-sm py-1 text-sm text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 dark:text-slate-400 dark:hover:text-white dark:focus-visible:ring-offset-[#121b2d] lg:min-h-0 lg:py-0"
                      >
                        <span className="break-words">{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 dark:border-[#24324a] sm:mt-12 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:pt-8">
          <p className="break-words text-sm text-slate-500 dark:text-slate-400">
            &copy; {year} PixelMart. All rights reserved.
          </p>
          <p className="break-words text-sm text-slate-500 dark:text-slate-400">
            Secure marketplace for digital products.
          </p>
        </div>
      </div>
    </footer>
  );
}
