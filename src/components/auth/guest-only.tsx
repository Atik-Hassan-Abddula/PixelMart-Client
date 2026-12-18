"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuthSession } from "@/hooks/use-auth-session";

type GuestOnlyProps = {
  children: React.ReactNode;
  redirectTo?: string;
};

/**
 * Client-side guard for auth pages. Redirects authenticated users away.
 * Backend remains the authority for actual authorization.
 */
export function GuestOnly({ children, redirectTo = "/" }: GuestOnlyProps) {
  const router = useRouter();
  const { isAuthenticated, isPending } = useAuthSession();

  useEffect(() => {
    if (!isPending && isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isAuthenticated, isPending, redirectTo, router]);

  if (isPending) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" aria-live="polite">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking session...
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" aria-live="polite">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Redirecting...
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
