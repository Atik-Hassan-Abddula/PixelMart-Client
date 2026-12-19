"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuthSession } from "@/hooks/use-auth-session";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const denied = searchParams.get("error") === "access_denied";
  const { isAuthenticated, isPending: sessionPending, user } = useAuthSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (sessionPending) return;
    if (isAuthenticated && user?.role === "ADMIN" && user?.status === "ACTIVE") {
      router.replace("/dashboard/admin");
    }
  }, [isAuthenticated, sessionPending, router, user?.role, user?.status]);

  const derivedError =
    formError ??
    (denied ? "Admin access is required to continue." : null) ??
    (!sessionPending && isAuthenticated && user?.role && user.role !== "ADMIN"
      ? "This account does not have administrator access. Please use the appropriate sign-in page."
      : null);

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) errors.email = "Please enter a valid email address.";
    if (!password) errors.password = "Password is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        callbackURL: "/dashboard/admin",
      });

      if (error) {
        const message = error.message || "Unable to sign in. Please check your credentials.";
        setFormError(message);
        toast.error(message);
        return;
      }

      const sessionResult = await authClient.getSession();
      const sessionUser = sessionResult.data?.user as { role?: unknown; status?: unknown } | undefined;
      const role = sessionUser?.role;
      const status = sessionUser?.status;

      // Only verified ADMIN users with an active account may access the admin dashboard.
      if (role !== "ADMIN" || status !== "ACTIVE") {
        // Deny access. Sign out the non-admin session created via the admin portal.
        try {
          await authClient.signOut();
        } catch {
          // Ignore sign-out errors; access is still denied by redirect/guard below.
        }
        const message =
          role === "BUYER" || role === "SELLER"
            ? "This account does not have administrator access. Buyer and seller accounts cannot sign in to the admin portal."
            : "Administrator access is required. This account cannot access the admin dashboard.";
        setFormError(message);
        toast.error("Admin access denied.");
        router.replace("/admin/login?error=access_denied");
        return;
      }

      toast.success("Admin sign-in successful.");
      router.push("/dashboard/admin");
      router.refresh();
    } catch {
      const message = "We couldn't connect to the server. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="overflow-hidden border-border/80 shadow-md">
      <div className="border-b border-border bg-slate-950 px-6 py-5 text-white sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">PixelMart</p>
            <p className="text-sm font-medium text-slate-100">Admin Portal</p>
          </div>
        </div>
      </div>

      <CardHeader className="space-y-2 p-6 sm:p-8 sm:pb-4">
        <p className="text-sm font-medium text-brand">Restricted access</p>
        <h1 className="text-2xl font-semibold leading-none tracking-tight text-foreground">Administrator sign in</h1>
        <CardDescription className="text-sm leading-6">
          Sign in with an authorized administrator account to manage PixelMart.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 pt-0 sm:p-8 sm:pt-0">
        {sessionPending ? (
          <div className="mb-4 flex items-center gap-2 rounded-md border border-border bg-surface-muted px-3 py-2 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Checking your session...
          </div>
        ) : null}

        {derivedError ? (
          <Alert variant="destructive" className="mb-4">
            <AlertTitle>Access restricted</AlertTitle>
            <AlertDescription>{derivedError}</AlertDescription>
          </Alert>
        ) : null}

        <form className="space-y-4" onSubmit={onSubmit} noValidate>
          <div className="space-y-2">
            <Label htmlFor="admin-email">Admin email</Label>
            <Input
              id="admin-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="admin@pixelmart.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
              }}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "admin-email-error" : undefined}
              disabled={isSubmitting}
              required
            />
            {fieldErrors.email ? <p id="admin-email-error" className="text-sm text-danger" role="status">{fieldErrors.email}</p> : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">Password</Label>
            <div className="relative">
              <Input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? "admin-password-error" : undefined}
                disabled={isSubmitting}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-md text-muted-2 transition-colors hover:text-foreground"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
            {fieldErrors.password ? <p id="admin-password-error" className="text-sm text-danger" role="status">{fieldErrors.password}</p> : null}
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || sessionPending}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Signing in...
              </>
            ) : (
              "Sign in to Admin"
            )}
          </Button>
        </form>

        <p className="mt-4 text-xs leading-5 text-muted-2">
          This portal is for authorized PixelMart administrators only. Activity may be monitored.
        </p>
      </CardContent>

      <CardFooter className="flex flex-col items-start gap-2 border-t border-border p-6 sm:px-8">
        <p className="text-sm text-muted">
          Not an admin?{" "}
          <Link href="/login" className="font-medium text-brand hover:text-brand-hover hover:underline">
            Go to customer sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
