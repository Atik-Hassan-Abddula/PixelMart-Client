"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuthSession } from "@/hooks/use-auth-session";
import { API_BASE_URL } from "@/lib/public-api";

type SellerApplication = {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  storeName?: string;
  createdAt?: string | null;
  reviewedAt?: string | null;
};

function statusTone(status: SellerApplication["status"]) {
  if (status === "APPROVED") return "success" as const;
  if (status === "PENDING") return "warning" as const;
  return "danger" as const;
}

export function BecomeSellerCta() {
  const { user, isPending, isAuthenticated } = useAuthSession();
  const [app, setApp] = useState<SellerApplication | null>(null);
  const [loadingApp, setLoadingApp] = useState(false);
  const [appChecked, setAppChecked] = useState(false);

  useEffect(() => {
    if (isPending || !isAuthenticated || !user || user.role !== "BUYER") return;
    // BUYER: fetch existing application status from existing API.
    let cancelled = false;
    void (async () => {
      setLoadingApp(true);
      try {
        const res = await fetch(`${API_BASE_URL}/api/seller-applications/me`, {
          credentials: "include",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        if (cancelled) return;
        if (res.status === 404) {
          setApp(null);
          setAppChecked(true);
          return;
        }
        const json = (await res.json().catch(() => null)) as { data?: SellerApplication; message?: string } | null;
        if (!res.ok) {
          setApp(null);
          setAppChecked(true);
          return;
        }
        setApp((json?.data as SellerApplication) ?? null);
        setAppChecked(true);
      } catch {
        if (!cancelled) {
          setApp(null);
          setAppChecked(true);
        }
      } finally {
        if (!cancelled) setLoadingApp(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isPending, isAuthenticated, user]);

  const next = encodeURIComponent("/dashboard/buyer?tab=become-seller");

  return (
    <Card className="border-border/80 shadow-sm">
      <CardHeader>
        <CardTitle>Start your seller application</CardTitle>
        <CardDescription>Use the existing PixelMart seller application flow. No duplicate application system is used.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isPending ? (
          <div className="flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Checking your account...</div>
        ) : null}

        {!isPending && !isAuthenticated ? (
          <>
            <p className="text-sm leading-6 text-muted">You need an account to apply. Create a buyer account or sign in, then continue to the seller application from your dashboard.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild><Link href={`/register?next=${next}`}>Create account</Link></Button>
              <Button variant="outline" asChild><Link href={`/login?next=${next}`}>Sign in</Link></Button>
            </div>
          </>
        ) : null}

        {!isPending && isAuthenticated && user?.role === "ADMIN" ? (
          <Alert>
            <AlertTitle>Admin account</AlertTitle>
            <AlertDescription>
              Admin accounts cannot submit buyer seller applications. Use the admin dashboard to review seller applications.
              <div className="mt-3"><Button size="sm" variant="outline" asChild><Link href="/dashboard/admin">Go to admin dashboard</Link></Button></div>
            </AlertDescription>
          </Alert>
        ) : null}

        {!isPending && isAuthenticated && user?.role === "SELLER" ? (
          <Alert>
            <AlertTitle>You are already a seller</AlertTitle>
            <AlertDescription>
              Your account has seller access. You can manage products, orders, and earnings from the Seller Dashboard.
              <div className="mt-3"><Button size="sm" asChild><Link href="/dashboard/seller">Open Seller Dashboard</Link></Button></div>
            </AlertDescription>
          </Alert>
        ) : null}

        {!isPending && isAuthenticated && user?.role === "BUYER" ? (
          <>
            {loadingApp ? (
              <div className="flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Checking application status...</div>
            ) : null}

            {!loadingApp && app?.status === "PENDING" ? (
              <Alert>
                <AlertTitle className="flex items-center gap-2">Application pending <Badge tone={statusTone("PENDING")}>PENDING</Badge></AlertTitle>
                <AlertDescription>
                  Your seller application{app.storeName ? ` for “${app.storeName}”` : ""} is pending admin review. You can view its status in your buyer dashboard.
                </AlertDescription>
              </Alert>
            ) : null}

            {!loadingApp && app?.status === "APPROVED" ? (
              <Alert>
                <AlertTitle className="flex items-center gap-2">Application approved <Badge tone={statusTone("APPROVED")}>APPROVED</Badge></AlertTitle>
                <AlertDescription>
                  Your seller application was approved. If your seller role is active, continue to the Seller Dashboard. If you were just approved, sign out and sign in again to refresh your session.
                </AlertDescription>
              </Alert>
            ) : null}

            {!loadingApp && app?.status === "REJECTED" ? (
              <Alert variant="destructive">
                <AlertTitle className="flex items-center gap-2">Application rejected <Badge tone={statusTone("REJECTED")}>REJECTED</Badge></AlertTitle>
                <AlertDescription>
                  Your previous application was not approved. You can review the status and submit a new application using the existing buyer dashboard flow.
                </AlertDescription>
              </Alert>
            ) : null}

            {!loadingApp && appChecked && !app ? (
              <p className="text-sm leading-6 text-muted">No seller application was found for your account. You can apply from the Buyer Dashboard.</p>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              {app?.status === "APPROVED" ? (
                <Button asChild><Link href="/dashboard/seller">Go to Seller Dashboard <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
              ) : (
                <Button asChild><Link href="/dashboard/buyer?tab=become-seller">{app?.status === "REJECTED" ? "Review & reapply" : app?.status === "PENDING" ? "View application status" : "Apply in Buyer Dashboard"} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></Button>
              )}
              <Button variant="outline" asChild><Link href="/products">Browse marketplace</Link></Button>
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  );
}
