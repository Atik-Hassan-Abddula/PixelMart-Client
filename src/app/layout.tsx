import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, Hind_Siliguri } from "next/font/google";
import { CartProvider } from "@/components/cart/cart-provider";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import { CompareProvider } from "@/components/compare/compare-provider";
import { AiFloatingButton } from "@/components/ai/ai-floating-button";
import { AiChatPanel } from "@/components/ai/ai-chat-panel";
import { AiChatProvider } from "@/components/ai/ai-chat-provider";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { InitialLoadingScreen } from "@/components/ui/initial-loading-screen";
import { RouteTransitionIndicator } from "@/components/ui/route-transition-indicator";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { AppToaster } from "@/components/theme/app-toaster";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-hind-siliguri",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PixelMart | Premium Digital Marketplace",
    template: "%s | PixelMart",
  },
  description:
    "PixelMart is a premium digital marketplace where creators sell quality digital products and buyers discover assets they can trust.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/apple-icon" }],
    shortcut: ["/icon.svg"],
  },
};

const themeInitScript = `
(() => {
  try {
    const stored = localStorage.getItem('pixelmart-theme');
    const theme = stored === 'dark' || stored === 'light'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  } catch (_) {}
})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${hindSiliguri.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col overflow-x-hidden bg-background text-foreground">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-md"
        >
          Skip to content
        </a>
        <InitialLoadingScreen />
        <Suspense fallback={null}>
          <RouteTransitionIndicator />
        </Suspense>
        <ThemeProvider>
          <WishlistProvider>
            <CompareProvider>
              <CartProvider>
                <AiChatProvider>
                  <SiteHeader />
                  <main id="main-content" className="flex-1">
                    {children}
                  </main>
                  <SiteFooter />
                  <Suspense fallback={null}>
                    <AiChatPanel />
                  </Suspense>
                  <Suspense fallback={null}>
                    <AiFloatingButton />
                  </Suspense>
                  <AppToaster />
                </AiChatProvider>
              </CartProvider>
            </CompareProvider>
          </WishlistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
