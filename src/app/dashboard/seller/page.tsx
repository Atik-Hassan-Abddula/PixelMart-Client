import { Suspense } from "react";
import { SellerDashboard } from "@/components/dashboard/seller-dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerDashboardPage() {
  return (
    <Suspense fallback={<div className="container-shell py-10"><Skeleton className="h-10 w-64" /><Skeleton className="mt-4 h-64 w-full" /></div>}>
      <SellerDashboard />
    </Suspense>
  );
}
