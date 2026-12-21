"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, Package, ShoppingBag, UserCircle2, Users } from "lucide-react";
import { DashboardProfileMenu } from "@/components/profile/dashboard-profile-menu";
import { MyProfilePanel } from "@/components/profile/my-profile-panel";
import { DashboardBrand, DashboardSidebar, DashboardSidebarContent, DashboardSidebarFooter, DashboardSidebarGroupLabel, DashboardSidebarHeader, DashboardSidebarInset, DashboardSidebarNav, DashboardSidebarProvider, DashboardSidebarTrigger, type DashboardNavItem } from "@/components/ui/dashboard-shell";
import { useAuthSession } from "@/hooks/use-auth-session";

export function MyProfilePageClient() {
  const router = useRouter();
  const { isAuthenticated, isPending, user } = useAuthSession();

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      router.replace("/login?next=%2Fdashboard%2Fprofile");
    }
  }, [isAuthenticated, isPending, router]);

  if (isPending) return <div className="container-shell py-10 text-sm text-muted">Loading profile...</div>;
  if (!isAuthenticated || !user) return null;

  const navItems: DashboardNavItem[] = user.role === "ADMIN"
    ? [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        { id: "users", label: "Users", icon: Users },
        { id: "profile", label: "My Profile", icon: UserCircle2 },
      ]
    : user.role === "SELLER"
      ? [
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "products", label: "Products", icon: Package },
          { id: "orders", label: "Orders", icon: ShoppingBag },
          { id: "profile", label: "My Profile", icon: UserCircle2 },
        ]
      : [
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "orders", label: "Orders", icon: ShoppingBag },
          { id: "profile", label: "My Profile", icon: UserCircle2 },
        ];

  const dashboardPath = user.role === "ADMIN" ? "/dashboard/admin" : user.role === "SELLER" ? "/dashboard/seller" : "/dashboard/buyer";
  const subtitle = user.role === "ADMIN" ? "Admin dashboard" : user.role === "SELLER" ? "Seller dashboard" : "Buyer dashboard";

  return (
    <DashboardSidebarProvider>
      <div className="min-h-[calc(100vh-73px)] bg-background lg:flex">
        <DashboardSidebar>
          <DashboardSidebarHeader>
            <DashboardBrand subtitle={subtitle} />
          </DashboardSidebarHeader>
          <DashboardSidebarContent>
            <DashboardSidebarGroupLabel>Navigation</DashboardSidebarGroupLabel>
            <DashboardSidebarNav
              items={navItems}
              activeId="profile"
              onSelect={(id) => {
                if (id === "profile") return;
                router.push(dashboardPath);
              }}
            />
          </DashboardSidebarContent>
          <DashboardSidebarFooter>
            <p className="text-xs text-muted">Account</p>
          </DashboardSidebarFooter>
        </DashboardSidebar>
        <DashboardSidebarInset>
          <div className="container-shell py-6 sm:py-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <DashboardSidebarTrigger />
              <DashboardProfileMenu />
            </div>
            <MyProfilePanel />
          </div>
        </DashboardSidebarInset>
      </div>
    </DashboardSidebarProvider>
  );
}
