import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AdminLoginForm } from "@/components/auth/admin-login-form";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Admin Sign in",
  description: "Administrator sign in for PixelMart.",
};

function AdminLoginFallback() {
  return (
    <Card className="border-border/80 shadow-md">
      <CardHeader className="space-y-3 p-6 sm:p-8">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-full" />
      </CardHeader>
      <CardContent className="space-y-4 p-6 pt-0 sm:p-8 sm:pt-0">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-12 w-full" />
      </CardContent>
    </Card>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-background">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-64 bg-[linear-gradient(180deg,#0f172a_0%,#1e293b_100%)]" />
        <div className="absolute -top-16 right-[-4rem] h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
        <div className="absolute top-40 left-[-5rem] h-56 w-56 rounded-full bg-sky-400/10 blur-3xl" />
      </div>

      <div className="container-shell relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center py-10 sm:py-14">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand text-sm font-bold tracking-tight text-white shadow-xs">
              PM
            </span>
            <span className="text-xl font-semibold tracking-tight text-white">PixelMart</span>
          </Link>
          <p className="mt-3 text-sm text-slate-300">Secure administration access</p>
        </div>

        <div className="w-full max-w-md">
          <Suspense fallback={<AdminLoginFallback />}>
            <AdminLoginForm />
          </Suspense>
        </div>

        <p className="mt-6 text-center text-xs text-muted-2">
          Authorized personnel only. Use your assigned administrator credentials.
        </p>
      </div>
    </div>
  );
}
