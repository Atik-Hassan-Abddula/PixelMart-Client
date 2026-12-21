import type { Metadata } from "next";
import { WishlistPage } from "@/components/wishlist/wishlist-page";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved PixelMart products.",
};

export default function WishlistRoutePage() {
  return <WishlistPage />;
}
