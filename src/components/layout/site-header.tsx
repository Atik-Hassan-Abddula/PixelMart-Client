"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  GitCompareArrows,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  ShoppingBag,
  ShoppingCart,
  UserCircle2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuthSession, type AppUserRole } from "@/hooks/use-auth-session";
import { useCart } from "@/components/cart/cart-provider";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { useCompare } from "@/components/compare/compare-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { resolveAvatarSrc } from "@/lib/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const navLinks = [
  { href: "/products", label: "Explore Products" },
  { href: "/#categories", label: "Categories" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/become-a-seller", label: "Become a Seller" },
];

type RoleNavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

function getRoleNavItems(role: AppUserRole | null): RoleNavItem[] {
  if (role === "ADMIN") {
    return [{ href: "/dashboard/admin", label: "Admin dashboard", icon: Shield }];
  }
  if (role === "SELLER") {
    return [{ href: "/dashboard/seller", label: "Seller dashboard", icon: LayoutDashboard }];
  }
  if (role === "BUYER") {
    return [{ href: "/dashboard/buyer", label: "My dashboard", icon: ShoppingBag }];
  }
  return [];
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  const first = parts[0]?.[0] ?? "";
  const second = parts.length > 1 ? parts[parts.length - 1]?.[0] ?? "" : "";
  return (first + second).toUpperCase() || "U";
}

function roleLabel(role: AppUserRole | null) {
  if (role === "ADMIN") return "Admin";
  if (role === "SELLER") return "Seller";
  if (role === "BUYER") return "Buyer";
  return "Account";
}

export function SiteHeader() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const { user, isPending, isAuthenticated } = useAuthSession();
  const { count: cartCount } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { count: compareCount } = useCompare();



  const closeMobile = () => setOpen(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message || "Unable to sign out. Please try again.");
        return;
      }
      toast.success("You have been signed out.");
      closeMobile();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign out. Please try again.");
    } finally {
      setIsSigningOut(false);
    }
  };

  const roleItems = user ? getRoleNavItems(user.role) : [];
  const avatarSrc = user ? resolveAvatarSrc(user.image, user.id) : null;

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/72">
      <div className="container-shell">
        <div className="flex h-[72px] items-center gap-4 lg:gap-6">
          <div className="flex min-w-0 items-center gap-4 lg:gap-8">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-xl text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label="PixelMart home"
              onClick={closeMobile}
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-sm font-bold tracking-tight text-white shadow-sm ring-1 ring-white/10 transition-transform duration-200 group-hover:scale-[1.02]">
                PM
              </span>
              <div className="hidden sm:block">
                <span className="block text-[1.05rem] font-semibold leading-none tracking-tight text-foreground">
                  PixelMart
                </span>
                <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.18em] text-muted-2">
                  Digital Marketplace
                </span>
              </div>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors duration-200 hover:bg-surface-muted/70 hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="ml-auto hidden items-center gap-2 lg:flex">
            <ThemeToggle />

            <Link
              href="/compare"
              className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-all duration-200 hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={compareCount > 0 ? `Compare, ${compareCount} products selected` : "Compare products"}
            >
              <GitCompareArrows className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-105" aria-hidden="true" />
              {compareCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-brand px-1 py-0.5 text-[10px] font-semibold leading-none text-white shadow-sm ring-2 ring-background">
                  {compareCount > 99 ? "99+" : compareCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/wishlist"
              className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-all duration-200 hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={wishlistCount > 0 ? `Wishlist, ${wishlistCount} saved items` : "Wishlist"}
            >
              <Heart className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-105" aria-hidden="true" />
              {wishlistCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-brand px-1 py-0.5 text-[10px] font-semibold leading-none text-white shadow-sm ring-2 ring-background">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              ) : null}
            </Link>

            <Link
              href="/cart"
              className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-all duration-200 hover:bg-surface-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : "Cart"}
            >
              <ShoppingCart className="h-[18px] w-[18px] transition-transform duration-200 group-hover:scale-105" aria-hidden="true" />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-brand px-1 py-0.5 text-[10px] font-semibold leading-none text-white shadow-sm ring-2 ring-background">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>

            <div className="mx-1 hidden h-6 w-px bg-border/80 lg:block" aria-hidden="true" />

            {isPending ? (
              <div className="flex items-center gap-2 pl-1" aria-label="Loading session" aria-live="polite">
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="hidden h-4 w-20 xl:block" />
              </div>
            ) : isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="h-11 gap-2 rounded-full px-1.5 pr-2.5 hover:bg-surface-muted/80 data-[state=open]:bg-surface-muted"
                  >
                    <Avatar className="h-10 w-10 border border-border/80 shadow-sm ring-2 ring-background transition-transform duration-200 hover:scale-[1.03]">
                      {avatarSrc ? <AvatarImage src={avatarSrc} alt={`${user.name} profile picture`} /> : null}
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-[120px] truncate text-sm font-medium text-foreground xl:block">
                      {user.name}
                    </span>
                    <ChevronDown className="h-4 w-4 text-muted-2" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 rounded-xl border-border/80 p-1.5 shadow-lg">
                  <DropdownMenuLabel className="px-3 py-2.5 font-normal">
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <p className="truncate text-xs text-muted-2">{user.email}</p>
                      <p className="text-xs font-medium text-brand">{user.role ? `${roleLabel(user.role)} account` : "Account"}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="rounded-lg px-3 py-2.5">
                    <Link href="/dashboard/profile" className="cursor-pointer">
                      <UserCircle2 className="h-4 w-4" />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  {roleItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <DropdownMenuItem key={item.href} asChild className="rounded-lg px-3 py-2.5">
                        <Link href={item.href} className="cursor-pointer">
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      void handleSignOut();
                    }}
                    disabled={isSigningOut}
                    className="rounded-lg px-3 py-2.5 text-danger focus:text-danger"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-brand px-5 text-sm font-medium text-white shadow-sm transition-all duration-200 hover:bg-brand-hover hover:shadow"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <Link
              href="/compare"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label={compareCount > 0 ? `Compare, ${compareCount} products selected` : "Compare products"}
            >
              <GitCompareArrows className="h-5 w-5" aria-hidden="true" />
              {compareCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-brand px-1 py-0.5 text-[10px] font-semibold leading-none text-white ring-2 ring-background">
                  {compareCount > 99 ? "99+" : compareCount}
                </span>
              ) : null}
            </Link>
            <Link
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : "Cart"}
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              {cartCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[18px] items-center justify-center rounded-full bg-brand px-1 py-0.5 text-[10px] font-semibold leading-none text-white ring-2 ring-background">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/80 bg-surface/70 text-foreground shadow-xs transition-colors hover:bg-surface-muted"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-border/70 bg-background/95 backdrop-blur-xl lg:hidden">
          <div className="container-shell py-4">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                  onClick={closeMobile}
                >
                  {link.label}
                </Link>
              ))}

              <div className="my-2 h-px bg-border/70" />

              <Link
                href="/compare"
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                onClick={closeMobile}
              >
                <span className="inline-flex items-center gap-2">
                  <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                  Compare
                </span>
                {compareCount > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                    {compareCount > 99 ? "99+" : compareCount}
                  </span>
                ) : null}
              </Link>

              <Link
                href="/wishlist"
                className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                onClick={closeMobile}
              >
                <span className="inline-flex items-center gap-2">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  Wishlist
                </span>
                {wishlistCount > 0 ? (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                    {wishlistCount > 99 ? "99+" : wishlistCount}
                  </span>
                ) : null}
              </Link>

              <div className="mt-3 border-t border-border/70 pt-4">
                {isPending ? (
                  <div className="flex items-center gap-3 px-3 py-2" aria-label="Loading session" aria-live="polite">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  </div>
                ) : isAuthenticated && user ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 rounded-xl px-3 py-2">
                      <Avatar className="h-10 w-10 border border-border/80 shadow-sm">
                        {avatarSrc ? <AvatarImage src={avatarSrc} alt={`${user.name} profile picture`} /> : null}
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                        <p className="truncate text-xs text-muted-2">{user.email} · {roleLabel(user.role)}</p>
                      </div>
                    </div>

                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                      onClick={closeMobile}
                    >
                      <UserCircle2 className="h-4 w-4" aria-hidden="true" />
                      My Profile
                    </Link>
                    {roleItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                          onClick={closeMobile}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          {item.label}
                        </Link>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      disabled={isSigningOut}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-60"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      {isSigningOut ? "Signing out..." : "Sign out"}
                    </button>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <Link
                      href="/login"
                      className="inline-flex h-11 items-center justify-center rounded-full border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                      onClick={closeMobile}
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/register"
                      className="inline-flex h-11 items-center justify-center rounded-full bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
                      onClick={closeMobile}
                    >
                      Get started
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
