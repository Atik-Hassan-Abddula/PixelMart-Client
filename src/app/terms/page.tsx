import type { Metadata } from "next";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "PixelMart terms and conditions for using the marketplace, buying products, and selling digital products.",
};

const updated = "March 11, 2026";

function TermsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-border py-8 last:border-b-0">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-7 text-muted sm:text-base">{children}</div>
    </section>
  );
}

export default function TermsPage() {
  return (
    <div className="bg-background">
      <div className="border-b border-border bg-surface">
        <div className="container-shell py-14 sm:py-16">
          <SectionHeading
            eyebrow="Legal"
            title="Terms & Conditions"
            description="These terms describe the basic rules for using PixelMart based on the platform&apos;s current features and workflows. They are not legal advice."
          />
          <p className="mt-4 text-sm text-muted-2">Last updated: {updated}</p>
        </div>
      </div>

      <div className="container-shell py-10 sm:py-12">
        <Alert className="mb-8">
          <AlertTitle>Business/legal review recommended</AlertTitle>
          <AlertDescription>
            These terms are a practical product-level draft based on verified PixelMart behavior. Final legal terms (including jurisdiction, dispute handling, and formal policies) should be reviewed by the project owner or legal counsel before production use.
          </AlertDescription>
        </Alert>

        <div className="mx-auto max-w-4xl rounded-xl border border-border bg-surface px-6 shadow-xs sm:px-8">
          <TermsSection title="1. Using PixelMart">
            <p>PixelMart is a digital marketplace where users can browse products, create accounts, purchase digital products, and (when approved) sell digital products. By using the platform, you agree to use it lawfully and responsibly.</p>
          </TermsSection>

          <TermsSection title="2. Accounts and responsibilities">
            <p>You are responsible for maintaining the accuracy of your account information and for activity performed through your account. You must not attempt to access accounts, dashboards, or data you are not authorized to use.</p>
            <p>PixelMart uses role-based access (Buyer, Seller, Admin) and account status controls. Access may be limited or denied when an account is not active or not authorized for a specific action.</p>
          </TermsSection>

          <TermsSection title="3. Buyer responsibilities">
            <p>Buyers are responsible for reviewing product details before purchase, including pricing, description, and file information shown on the product page. Buyers must use purchased digital products in accordance with applicable laws and any rights or license terms provided by the seller.</p>
          </TermsSection>

          <TermsSection title="4. Seller applications and seller responsibilities">
            <p>Users may apply to become sellers through the platform&apos;s seller application flow. Seller applications are subject to admin review and approval. Approval is required before seller access is granted.</p>
            <p>Sellers are responsible for the accuracy of their store and product information, for having the right to sell the submitted digital content, and for complying with platform rules. Sellers must not upload unlawful, misleading, or unauthorized content.</p>
          </TermsSection>

          <TermsSection title="5. Product listings and approval">
            <p>Product listings may be reviewed by admins before appearing publicly. PixelMart may approve, reject, or archive products through admin moderation workflows. Rejected products may include a rejection reason.</p>
          </TermsSection>

          <TermsSection title="6. Purchases, payments, and order records">
            <p>Product purchases are processed through Stripe Checkout. Order and payment records are stored to track purchase status and access eligibility. Prices and totals shown in an order are based on the order snapshot captured at purchase time.</p>
            <p><span className="font-medium text-foreground">Review needed:</span> Any refund, chargeback, or cancellation policy beyond the technical payment/order status handling implemented in the platform should be defined by the project owner.</p>
          </TermsSection>

          <TermsSection title="7. Digital downloads">
            <p>Digital downloads are intended for eligible paid purchases and are subject to server-side authorization checks. Access to downloads may be unavailable for orders that are not paid/eligible or when account/order status does not permit access.</p>
          </TermsSection>

          <TermsSection title="8. Reviews and moderation">
            <p>Reviews are intended for eligible buyers with verified paid purchases. PixelMart may limit, hide, or remove reviews through moderation workflows. Admin review-removal actions may require a moderation reason.</p>
          </TermsSection>

          <TermsSection title="9. Prohibited misuse">
            <p>You must not misuse PixelMart. This includes attempting unauthorized access, bypassing security controls, submitting fraudulent information, interfering with the platform, or using the marketplace for unlawful activity.</p>
          </TermsSection>

          <TermsSection title="10. Account suspension or blocking">
            <p>PixelMart may restrict access for accounts that violate platform rules or pose a security/integrity risk. Blocked or inactive accounts may be prevented from using protected features.</p>
          </TermsSection>

          <TermsSection title="11. Changes to these terms">
            <p>These terms may be updated as the platform changes. Continued use of PixelMart after updates means the updated terms apply from their effective date. For privacy information, see the <Link href="/privacy" className="font-medium text-brand underline-offset-4 hover:underline">Privacy Policy</Link>.</p>
          </TermsSection>
        </div>
      </div>
    </div>
  );
}
