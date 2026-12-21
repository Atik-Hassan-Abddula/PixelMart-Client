import type { Metadata } from "next";
import { FaqPageContent } from "@/components/faq/faq-page-content";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about PixelMart accounts, purchases, downloads, sellers, and support.",
};

export default function FaqPage() {
  return (
    <div className="bg-background">
      <section className="container-shell py-14 sm:py-16">
        <FaqPageContent />
      </section>
    </div>
  );
}
