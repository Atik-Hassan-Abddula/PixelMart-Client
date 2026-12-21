"use client";

import { useState } from "react";
import { LifeBuoy, Mail, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type FaqItem = { question: string; answer: React.ReactNode };

const faqs: FaqItem[] = [
  {
    question: "How do I create a PixelMart account?",
    answer: (
      <p>
        Go to the <span className="font-medium text-foreground">Create account</span> / Register page, enter your details, and submit the sign-up form. After signing in, you can browse products, manage your cart, and access your account dashboard.
      </p>
    ),
  },
  {
    question: "How can I purchase a digital product?",
    answer: (
      <p>
        Browse products on the Explore Products page, open a product details page, and add it to your cart. When you proceed to checkout, PixelMart creates a secure Stripe Checkout session. After payment is completed and verified by the backend, the order is marked as paid and the purchase becomes available in your account.
      </p>
    ),
  },
  {
    question: "Which payment methods are supported?",
    answer: (
      <p>
        Payments are processed through <span className="font-medium text-foreground">Stripe Checkout</span>. The available payment methods shown during checkout depend on the Stripe Checkout flow used for your purchase.
      </p>
    ),
  },
  {
    question: "Where can I find my purchased products?",
    answer: (
      <p>
        After signing in, open your <span className="font-medium text-foreground">Buyer Dashboard</span>. Your paid purchases and download access are available from the buyer account area (including My Downloads).
      </p>
    ),
  },
  {
    question: "How do I download my purchased files?",
    answer: (
      <p>
        After successful payment verification, eligible buyers can download purchased digital files from the <span className="font-medium text-foreground">Buyer Dashboard</span> (My Downloads). Downloads are available for paid purchases and are served through PixelMart&apos;s protected download flow.
      </p>
    ),
  },
  {
    question: "Can I access my purchases after logging out?",
    answer: (
      <p>
        Yes. Your purchases are tied to your account. Sign back in with the same account to access your dashboard and available downloads.
      </p>
    ),
  },
  {
    question: "What should I do if my download link is not working?",
    answer: (
      <p>
        First, make sure you are signed in to the same account used for the purchase and try accessing the file from your Buyer Dashboard. If the issue continues, contact support through the <span className="font-medium text-foreground">Contact</span> page and include relevant details such as your account email and the affected order/product.
      </p>
    ),
  },
  {
    question: "Can I request a refund?",
    answer: (
      <p>
        Refund handling may depend on the specific order and payment situation. If you need help with a purchase or refund-related issue, contact PixelMart through the Contact page so the request can be reviewed.
      </p>
    ),
  },
  {
    question: "How do I become a seller on PixelMart?",
    answer: (
      <p>
        Sign in as a buyer and open the <span className="font-medium text-foreground">Become a Seller</span> page or the seller application section in your Buyer Dashboard. Submit your seller application for admin review. If approved, your account receives seller access.
      </p>
    ),
  },
  {
    question: "How can I upload and sell my digital products?",
    answer: (
      <p>
        After your seller application is approved, use the <span className="font-medium text-foreground">Seller Dashboard</span> to create product listings and upload product assets. Products go through admin review before they appear as approved marketplace listings.
      </p>
    ),
  },
  {
    question: "How do seller earnings and withdrawals work?",
    answer: (
      <p>
        Sellers can view sales and earnings information in the Seller Dashboard, including calculated gross sales, platform commission, and estimated seller earnings based on paid orders. The current implementation uses a <span className="font-medium text-foreground">10% platform commission</span> and <span className="font-medium text-foreground">90% seller share</span> for realized eligible sales. PixelMart does not currently claim automatic payout transfers or external payout/withdrawal methods beyond the earnings information shown in the dashboard.
      </p>
    ),
  },
  {
    question: "How can I contact customer support?",
    answer: (
      <p>
        Use the <span className="font-medium text-foreground">Contact</span> page linked in the site footer. A public support email address, phone number, or live chat channel is not configured in this project source, so the Contact page is the available support channel. Include relevant details (such as your account email or order reference) to help with your request.
      </p>
    ),
  },
];

export function FaqPageContent() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-stretch lg:gap-10">
      <div className="flex flex-col gap-5">
        <div className="relative min-h-[280px] flex-1 overflow-hidden rounded-2xl border border-border bg-surface-muted shadow-sm sm:min-h-[340px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80"
            alt="Customer using a laptop for online shopping and support"
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1220]/75 via-[#0b1220]/15 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">PixelMart Help Center</p>
            <h2 className="mt-2 max-w-xs text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Clear answers for buyers and creators.
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-white/80">
              Learn how accounts, purchases, downloads, seller applications, and support work on PixelMart.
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

      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">FAQ</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted sm:text-base">
          Find practical answers about using PixelMart, from buying digital products to selling as a creator.
        </p>

        <div className="mt-8 space-y-3" aria-label="Frequently asked questions">
          {faqs.map((item, index) => {
            const isOpen = openIndex === index;
            const buttonId = `faq-page-button-${index}`;
            const panelId = `faq-page-panel-${index}`;
            return (
              <div key={item.question} className="rounded-xl border border-border bg-surface shadow-xs">
                <h2>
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
                </h2>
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
