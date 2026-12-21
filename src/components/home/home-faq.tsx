"use client";

import { useState } from "react";
import { LifeBuoy, Mail, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type FaqItem = { question: string; answer: React.ReactNode };

const faqs: FaqItem[] = [
  {
    question: "What is PixelMart?",
    answer: (
      <p>
        PixelMart is a digital marketplace where users can discover, purchase, and manage downloadable digital products.
        Creators can list approved digital goods, and buyers can browse products, purchase securely, and access their downloads.
      </p>
    ),
  },
  {
    question: "How do I purchase a digital product?",
    answer: (
      <p>
        Browse products on the Explore page, open a product details page, and add it to your cart. When you proceed to checkout,
        PixelMart creates a secure Stripe Checkout session. After payment is completed and verified by the backend, the order is marked
        as paid and the purchase becomes available in your account.
      </p>
    ),
  },
  {
    question: "How can I download my purchased products?",
    answer: (
      <p>
        After successful payment verification, eligible buyers can access secure downloads from the <span className="font-medium text-foreground">Buyer Dashboard</span> (My Downloads).
        Downloads are available only for paid purchases and are served through PixelMart&apos;s protected download flow.
      </p>
    ),
  },
  {
    question: "Are all products reviewed before publication?",
    answer: (
      <p>
        Yes. Products submitted by sellers go through an admin moderation workflow. Admins can review and approve or reject products before they appear
        as approved marketplace listings.
      </p>
    ),
  },
  {
    question: "How can I become a seller?",
    answer: (
      <p>
        Sign in as a buyer and open the <span className="font-medium text-foreground">Buyer Dashboard</span>. From the &quot;Become a Seller&quot; section, submit a seller application.
        An admin reviews the application and can approve or reject it. Approved accounts receive seller access.
      </p>
    ),
  },
  {
    question: "How much commission does PixelMart charge?",
    answer: (
      <p>
        PixelMart&apos;s current implementation uses a <span className="font-medium text-foreground">10% platform commission</span> and a <span className="font-medium text-foreground">90% seller share</span> for realized eligible sales.
        Seller earnings shown in the dashboard are calculated using this rule.
      </p>
    ),
  },
  {
    question: "How do sellers receive their earnings?",
    answer: (
      <p>
        Sellers can view earnings and sales analytics in the Seller Dashboard, including calculated gross sales, platform commission, and estimated seller earnings based on paid orders.
        PixelMart does not currently claim automatic payout transfers or external payout methods beyond the earnings information shown in the dashboard.
      </p>
    ),
  },
  {
    question: "What is PixelMart's refund policy?",
    answer: (
      <p>
        Refund handling may depend on the specific order and payment situation. If you need help with a purchase or refund-related issue,
        please contact PixelMart through the available support channel so the team can review the request.
      </p>
    ),
  },
  {
    question: "Are payments secure on PixelMart?",
    answer: (
      <p>
        PixelMart uses Stripe Checkout for payment processing and a backend payment verification flow to confirm payment status before granting paid access.
        Sensitive payment processing is handled server-side; however, this page does not claim that every production payment scenario has been runtime verified in this environment.
      </p>
    ),
  },
  {
    question: "How can I contact support?",
    answer: (
      <p>
        You can use the Contact link in the PixelMart footer for support inquiries. If you need account or order assistance, include relevant details (such as your account email or order reference)
        so support can help you more efficiently.
      </p>
    ),
  },
];

export function HomeFaq() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-stretch lg:gap-10">
      {/* Left: image + support card */}
      <div className="flex flex-col gap-5">
        <div className="relative min-h-[280px] flex-1 overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-xs sm:min-h-[340px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80"
            alt="Customer shopping digital products on a laptop"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/72 via-[#0b1220]/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">PixelMart support</p>
            <h3 className="mt-2 max-w-xs text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Answers before you buy or sell.
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-white/80">
              Clear guidance for purchases, downloads, seller applications, and platform policies.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5 shadow-xs sm:p-6">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <LifeBuoy className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-semibold tracking-tight text-foreground">Need a little more help?</h3>
              <p className="mt-2 text-sm leading-6 text-muted">
                Find helpful answers about shopping, digital downloads, payments and selling on PixelMart.
              </p>
              <Link href="/contact" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-brand transition-colors hover:text-brand-hover">
                <Mail className="h-4 w-4" aria-hidden="true" />
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Right: FAQ */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">FAQ</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
          Find answers to common questions about buying, selling, and using PixelMart.
        </p>

        <div className="mt-8 space-y-3">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            const buttonId = `faq-button-${index}`;
            const panelId = `faq-panel-${index}`;
            return (
              <div key={item.question} className="rounded-xl border border-border bg-surface shadow-xs">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex((prev) => (prev === index ? -1 : index))}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-foreground sm:text-[15px]">{item.question}</span>
                    <span
                      className={cn(
                        "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted transition-colors duration-200",
                        isOpen && "border-brand/30 bg-brand-soft text-brand"
                      )}
                      aria-hidden="true"
                    >
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-200 ease-out",
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-border px-5 py-4 text-sm leading-7 text-muted">
                      {item.answer}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
