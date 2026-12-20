import type { Metadata } from "next";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "PixelMart privacy policy describing verified data handling for accounts, purchases, seller features, and downloads.",
};

const updated = "March 11, 2026";

function PolicySection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-border py-8 last:border-b-0">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-7 text-muted sm:text-base">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="bg-background">
      <div className="border-b border-border bg-surface">
        <div className="container-shell py-14 sm:py-16">
          <SectionHeading
            eyebrow="Legal"
            title="Privacy Policy"
            description="This page explains how PixelMart handles data based on the application's current implemented behavior. It is not legal advice."
          />
          <p className="mt-4 text-sm text-muted-2">Last updated: {updated}</p>
        </div>
      </div>

      <div className="container-shell py-10 sm:py-12">
        <Alert className="mb-8">
          <AlertTitle>Business/legal review recommended</AlertTitle>
          <AlertDescription>
            This policy is written from verified product behavior in the PixelMart codebase. Final legal wording, retention periods, and jurisdiction-specific rights should be reviewed by the project owner or legal counsel before production use.
          </AlertDescription>
        </Alert>

        <div className="mx-auto max-w-4xl rounded-xl border border-border bg-surface px-6 shadow-xs sm:px-8">
          <PolicySection title="1. Information you provide">
            <p>When you create an account, PixelMart collects account information such as your name, email address, and password credentials handled through the authentication system. If you sign in with Google (when enabled), authentication is processed through the configured Google OAuth flow.</p>
            <p>If you apply to become a seller, PixelMart stores the information you submit in the seller application, such as store name and store description.</p>
          </PolicySection>

          <PolicySection title="2. Account, session, and authentication data">
            <p>PixelMart uses Better Auth for authentication and session management. Session data is used to keep you signed in, protect account access, and enforce role-based access (Buyer, Seller, Admin) and account status checks.</p>
            <p>Authentication-related cookies/sessions may be used by the application to maintain login state. Exact cookie settings depend on deployment/environment configuration.</p>
          </PolicySection>

          <PolicySection title="3. Purchases, orders, and downloads">
            <p>When you buy a digital product, PixelMart stores order-related information needed to process and display your purchase, including purchased items, pricing snapshots, order totals, payment status, and timestamps.</p>
            <p>Digital downloads are made available through authorized server endpoints. Access checks are intended to allow downloads only for eligible paid purchases associated with the buyer account.</p>
          </PolicySection>

          <PolicySection title="4. Payments">
            <p>Payments are processed through Stripe Checkout. PixelMart creates checkout sessions and verifies payment status through server-side Stripe integration and webhook verification. Payment records are stored for order/payment tracking.</p>
            <p>PixelMart does not expose Stripe secret keys in the client. Sensitive Stripe identifiers are not intended to be shown in normal admin payment list responses.</p>
          </PolicySection>

          <PolicySection title="5. Seller and product information">
            <p>Sellers can submit product information and upload product files (such as thumbnails, previews, and digital product files) through seller features. Product data may be reviewed by admins before public listing.</p>
            <p>Public product pages may display product details, seller name, ratings/reviews, and other marketplace information needed for buyers to evaluate a product.</p>
          </PolicySection>

          <PolicySection title="6. Reviews and user content">
            <p>If you submit a product review, PixelMart stores the review rating/comment and related product/order/user references needed to display and manage reviews. Reviews may be moderated by admins according to platform rules.</p>
          </PolicySection>

          <PolicySection title="7. Data security">
            <p>PixelMart includes server-side authorization checks, role-based access controls, and validated API flows for sensitive actions. No system can guarantee absolute security, and security also depends on correct deployment configuration and secret management.</p>
          </PolicySection>

          <PolicySection title="8. Data retention and user rights">
            <p>Data retention periods are not configured as a documented policy in this codebase. Requests related to account data access, correction, or deletion should be handled according to the project owner&apos;s operational and legal process.</p>
            <p><span className="font-medium text-foreground">Review needed:</span> The project owner should define retention periods, data deletion procedures, and applicable user-rights processes for the target jurisdiction.</p>
          </PolicySection>

          <PolicySection title="9. Contact">
            <p>A dedicated support/contact delivery channel is not fully configured in this codebase. For project support, use the <Link href="/contact" className="font-medium text-brand underline-offset-4 hover:underline">Contact page</Link> to see the current contact availability status.</p>
          </PolicySection>

          <PolicySection title="10. Changes to this policy">
            <p>This policy may be updated when PixelMart features or data-handling behavior change. The “Last updated” date on this page should be revised when changes are made.</p>
          </PolicySection>
        </div>
      </div>
    </div>
  );
}
