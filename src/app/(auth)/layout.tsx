import type { ReactNode } from "react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      >
        <div className="absolute -top-24 right-[-6rem] h-72 w-72 rounded-full bg-[#dbeafe] blur-3xl opacity-70" />
        <div className="absolute bottom-[-4rem] left-[-4rem] h-64 w-64 rounded-full bg-[#e0f2fe] blur-3xl opacity-70" />
      </div>

      <div className="container-shell relative grid min-h-[calc(100vh-4rem)] items-center gap-10 py-10 lg:grid-cols-2 lg:py-16">
        <div className="hidden max-w-xl lg:block">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-sm font-bold tracking-tight text-white shadow-xs">
              PM
            </span>
            <span className="text-xl font-semibold tracking-tight text-foreground">
              PixelMart
            </span>
          </Link>

          <p className="mt-8 text-sm font-semibold uppercase tracking-wide text-brand">
            Digital marketplace
          </p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-foreground xl:text-5xl xl:leading-[1.1]">
            Where quality digital products find their audience.
          </h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-muted">
            Join PixelMart to discover premium digital assets or start selling
            your work in a professional marketplace built for creators and
            buyers.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Trusted marketplace",
                description: "A professional experience for digital commerce.",
              },
              {
                title: "Built for creators",
                description: "Showcase your work and reach the right buyers.",
              },
              {
                title: "Secure by design",
                description: "Account access and sessions handled safely.",
              },
              {
                title: "Premium catalog",
                description: "Discover quality digital products with confidence.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-border bg-surface/80 p-4 shadow-xs backdrop-blur-sm"
              >
                <div className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m5 12 4 4 10-9"
                    />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
          {children}
        </div>
      </div>
    </div>
  );
}
