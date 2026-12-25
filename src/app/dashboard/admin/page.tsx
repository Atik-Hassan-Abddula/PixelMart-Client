import { Suspense } from "react";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="container-shell py-10"><Skeleton className="h-10 w-64" /><Skeleton className="mt-4 h-64 w-full" /></div>}>
      <AdminDashboard />
    </Suspense>
  );
}
