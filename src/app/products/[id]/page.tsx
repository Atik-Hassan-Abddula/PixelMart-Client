import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetailView } from "@/components/products/product-detail";
import { getPublicProductById } from "@/lib/public-api";

type PageProps = {
  params: Promise<{ id: string }>;
};

function getBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const product = await getPublicProductById(id);
    const description = product.shortDescription || `View ${product.name} on PixelMart.`;
    const canonical = `${getBaseUrl()}/products/${product.id}`;
    return {
      title: product.name,
      description,
      alternates: { canonical },
      openGraph: {
        title: `${product.name} | PixelMart`,
        description,
        url: canonical,
        type: "website",
      },
      twitter: {
        card: "summary",
        title: `${product.name} | PixelMart`,
        description,
      },
    };
  } catch {
    return {
      title: "Product details",
      description: "View product details on PixelMart.",
    };
  }
}

async function ProductDetailRoute({ params }: PageProps) {
  const { id } = await params;
  return <ProductDetailView key={id} productId={id} />;
}

function ProductDetailFallback() {
  return (
    <div className="container-shell py-8 sm:py-10">
      <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-10">
        <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-slate-200" />
        <div className="space-y-4">
          <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
          <div className="h-10 w-4/5 animate-pulse rounded bg-slate-200" />
          <div className="h-20 w-full animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ProductDetailFallback />}>
      <ProductDetailRoute params={params} />
    </Suspense>
  );
}
