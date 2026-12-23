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
  Shield,
  ShoppingBag,
  ShoppingCart,
  UserCircle2,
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
import { NotificationBell } from "@/components/notifications/notification-bell";

const navLinks = [
  { href: "/products", label: "Explore products" },
  { href: "/#categories", label: "Categories" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/become-a-seller", label: "Become a seller" },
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
  // Unknown/invalid role: no dashboard access link.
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
    <header className="sticky top-0 z-50 border-b border-border/80 bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      <div className="container-shell">
        <div className="flex h-16 min-w-0 items-center justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 items-center gap-8">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-2.5 rounded-md text-foreground"
              aria-label="PixelMart home"
              onClick={closeMobile}
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-sm font-bold tracking-tight text-white shadow-xs">
                PM
              </span>
              <span className="hidden text-lg font-semibold tracking-tight text-foreground min-[360px]:inline">
                PixelMart
              </span>
            </Link>

            <nav className="hidden min-w-0 items-center gap-1 xl:flex xl:flex-nowrap" aria-label="Primary">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="hidden shrink-0 items-center gap-2 xl:flex">
            <ThemeToggle />
            {isAuthenticated ? <NotificationBell /> : null}
            <Link
              href="/compare"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label={compareCount > 0 ? `Compare, ${compareCount} products selected` : "Compare products"}
            >
              <GitCompareArrows className="h-5 w-5" aria-hidden="true" />
              {compareCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow-xs">
                  {compareCount > 99 ? "99+" : compareCount}
                </span>
              ) : null}
            </Link>
            <Link
              href="/wishlist"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label={wishlistCount > 0 ? `Wishlist, ${wishlistCount} saved items` : "Wishlist"}
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              {wishlistCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow-xs">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              ) : null}
            </Link>
            <Link
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              aria-label={cartCount > 0 ? `Cart, ${cartCount} items` : "Cart"}
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
              {cartCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow-xs">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>
            {isPending ? (
              <div className="flex items-center gap-2" aria-label="Loading session" aria-live="polite">
                <Skeleton className="h-9 w-9 rounded-full" />
                <Skeleton className="h-4 w-20" />
              </div>
            ) : isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 gap-2 px-2 hover:bg-surface-muted">
                    <Avatar className="h-8 w-8">
                      {avatarSrc ? <AvatarImage src={avatarSrc} alt={`${user.name} profile picture`} /> : null}
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <span className="max-w-[140px] truncate text-sm font-medium text-foreground">
                      {user.name}
                    </span>
                    <ChevronDown className="h-4 w-4 text-muted-2" aria-hidden="true" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-1">
                      <p className="text-sm font-medium text-foreground">{user.name}</p>
                      <p className="truncate text-xs text-muted-2">{user.email}</p>
                      <p className="text-xs text-brand">{user.role ? `${roleLabel(user.role)} account` : "Account"}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/profile" className="cursor-pointer">
                      <UserCircle2 className="h-4 w-4" />
                      <span>My Profile</span>
                    </Link>
                  </DropdownMenuItem>
                  {roleItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <DropdownMenuItem key={item.href} asChild>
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
                    className="text-danger focus:text-danger"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>{isSigningOut ? "Signing out..." : "Sign out"}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-md px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-white shadow-xs transition-colors hover:bg-brand-hover"
                >
                  Get started
                </Link>
              </>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2 xl:hidden">
            {isAuthenticated ? <NotificationBell /> : null}
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-foreground transition-colors hover:bg-surface-muted"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                {open ? (
                  <>
                    <path d="M6 6l12 12" />
                    <path d="M18 6 6 18" />
                  </>
                ) : (
                  <>
                    <path d="M4 7h16" />
                    <path d="M4 12h16" />
                    <path d="M4 17h16" />
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="border-t border-border bg-surface xl:hidden">
          <nav className="container-shell flex max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto overscroll-contain py-4" aria-label="Mobile">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
                onClick={closeMobile}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/compare"
              className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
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
              className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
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
            <Link
              href="/cart"
              className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              onClick={closeMobile}
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                Cart
              </span>
              {cartCount > 0 ? (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              ) : null}
            </Link>

            <div className="mt-3 border-t border-border pt-4">
              {isPending ? (
                <div className="flex items-center gap-3 px-3 py-2" aria-label="Loading session" aria-live="polite">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
              ) : isAuthenticated && user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-md px-3 py-2">
                    <Avatar className="h-9 w-9">
                      {avatarSrc ? <AvatarImage src={avatarSrc} alt={`${user.name} profile picture`} /> : null}
                      <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                      <p className="truncate text-xs text-muted-2">
                        {user.email} · {roleLabel(user.role)}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/dashboard/profile"
                    className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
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
                        className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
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
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2.5 text-left text-sm font-medium text-danger transition-colors hover:bg-danger-soft disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {isSigningOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    className="inline-flex h-10 items-center justify-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
                    onClick={closeMobile}
                  >
                    Sign in
                  </Link>
                  <Link
                    href="/register"
                    className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
                    onClick={closeMobile}
                  >
                    Get started
                  </Link>
                </div>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
