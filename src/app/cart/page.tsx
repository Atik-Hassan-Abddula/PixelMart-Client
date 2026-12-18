import type { Metadata } from "next";
import { CartPage } from "@/components/cart/cart-page";

export const metadata: Metadata = {
  title: "Shopping Cart",
  description: "Review your selected digital products before checkout.",
};

export default function CartRoutePage() {
  return <CartPage />;
}
