"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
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
        Downloads are available only for paid purchases and are served through PixelMart’s protected download flow.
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
        Sign in as a buyer and open the <span className="font-medium text-foreground">Buyer Dashboard</span>. From the “Become a Seller” section, submit a seller application.
        An admin reviews the application and can approve or reject it. Approved accounts receive seller access.
      </p>
    ),
  },
  {
    question: "How much commission does PixelMart charge?",
    answer: (
      <p>
        PixelMart’s current implementation uses a <span className="font-medium text-foreground">10% platform commission</span> and a <span className="font-medium text-foreground">90% seller share</span> for realized eligible sales.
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
    <div className="mx-auto max-w-4xl">
      <div className="text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">FAQ</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
          Frequently Asked Questions
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted sm:text-base">
          Find answers to common questions about buying, selling, and using PixelMart.
        </p>
      </div>

      <div className="mt-10 space-y-3">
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
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                >
                  <span className="text-sm font-semibold text-foreground sm:text-base">{item.question}</span>
                  <span
                    className={cn(
                      "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted transition-transform duration-200",
                      isOpen && "rotate-180 text-brand"
                    )}
                    aria-hidden="true"
                  >
                    <ChevronDown className="h-4 w-4" />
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
                  <div className="border-t border-border px-5 py-4 text-sm leading-7 text-muted sm:px-6">
                    {item.answer}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
