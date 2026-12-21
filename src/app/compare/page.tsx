import type { Metadata } from "next";
import { ComparePage } from "@/components/compare/compare-page";

export const metadata: Metadata = {
  title: "Compare Products",
  description: "Compare PixelMart digital products side by side.",
};

export default function CompareRoutePage() {
  return <ComparePage />;
}
