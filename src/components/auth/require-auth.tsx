"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { useAuthSession, type AppUserRole } from "@/hooks/use-auth-session";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type RequireAuthProps = {
  children: React.ReactNode;
  allowedRoles?: AppUserRole[];
};

/**
 * Client-side UX guard for protected pages.
 * Backend remains the security authority and must enforce authorization independently.
 */
export function RequireAuth({ children, allowedRoles }: RequireAuthProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isPending } = useAuthSession();
  const notifiedRef = useRef(false);

  useEffect(() => {
    if (isPending) return;
    if (!isAuthenticated) {
      if (!notifiedRef.current) {
        notifiedRef.current = true;
        toast.info("Please sign in to continue.");
      }
      const next = pathname ? `?next=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${next}`);
    }
  }, [isAuthenticated, isPending, pathname, router]);

  if (isPending) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" aria-live="polite">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking your session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" aria-live="polite">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Redirecting to sign in...
        </div>
      </div>
    );
  }

  if (allowedRoles) {
    const hasAllowedRole = user.role !== null && allowedRoles.includes(user.role);
    if (!hasAllowedRole) {
      return (
        <div className="container-shell py-16">
          <div className="mx-auto max-w-lg">
            <Alert>
              <ShieldAlert className="h-4 w-4" />
              <AlertTitle>Access restricted</AlertTitle>
              <AlertDescription className="mt-2 space-y-4">
                <p>
                  Your account does not have permission to view this page.
                </p>
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => router.push("/")}>
                    Go home
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}
