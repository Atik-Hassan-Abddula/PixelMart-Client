import type { Metadata } from "next";
import { Mail, MessageSquareText, Shield } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/section-heading";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact PixelMart for support questions. The contact form validates your message and shows delivery availability status.",
};

export default function ContactPage() {
  return (
    <div className="bg-background">
      <section className="border-b border-border bg-surface">
        <div className="container-shell py-14 sm:py-16">
          <SectionHeading
            eyebrow="Contact"
            title="Get in touch with PixelMart"
            description="Have a question about the marketplace, your account, or a product experience? Use the form below. Delivery availability is shown honestly."
            align="left"
          />
        </div>
      </section>

      <section className="container-shell py-14 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <ContactForm />

          <div className="space-y-5">
            <Card className="border-border/80">
              <CardContent className="p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand"><MessageSquareText className="h-5 w-5" aria-hidden="true" /></div>
                <h2 className="mt-4 text-base font-semibold text-foreground">Before you send</h2>
                <p className="mt-2 text-sm leading-6 text-muted">Include the page, product, or account area related to your question so the request is clear if contact delivery is configured later.</p>
              </CardContent>
            </Card>

            <Card className="border-border/80">
              <CardContent className="p-6">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-soft text-brand"><Mail className="h-5 w-5" aria-hidden="true" /></div>
                <h2 className="mt-4 text-base font-semibold text-foreground">Support channel status</h2>
                <p className="mt-2 text-sm leading-6 text-muted">A public support email address, phone number, or live chat channel is not configured in this project source. This page does not invent contact details.</p>
              </CardContent>
            </Card>

            <Alert>
              <Shield className="h-4 w-4" aria-hidden="true" />
              <AlertTitle>Privacy note</AlertTitle>
              <AlertDescription>
                Do not include passwords, payment card numbers, or secret keys in your message.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </section>
    </div>
  );
}
