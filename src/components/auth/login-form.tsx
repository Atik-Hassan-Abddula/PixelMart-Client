"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

function getSafeNextPath(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const oauthError = searchParams.get("error");
  const { isAuthenticated, isPending: sessionPending, user } = useAuthSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGooglePending, setIsGooglePending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  useEffect(() => {
    if (!sessionPending && isAuthenticated) {
      const destination = nextPath ?? getDashboardPathForRole(user?.role);
      router.replace(destination);
    }
  }, [isAuthenticated, sessionPending, router, nextPath, user?.role]);

  const oauthErrorMessage =
    oauthError === "google_oauth_failed"
      ? "Google sign-in could not be completed. Please try again or use email and password."
      : oauthError
        ? "Sign-in could not be completed. Please try again."
        : null;

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!password) {
      errors.password = "Password is required.";
    }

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
        callbackURL: nextPath ?? "/",
      });

      if (error) {
        const message = error.message || "Unable to sign in. Please check your details.";
        setFormError(message);
        toast.error(message);
        return;
      }

      // Verify actual authenticated session before redirecting (prevents false-success
      // when cross-site cookies are blocked/misconfigured).
      const sessionResult = await authClient.getSession();
      const sessionUser = sessionResult.data?.user;
      const session = sessionResult.data?.session;
      if (sessionResult.error || !session || !sessionUser) {
        const message = "Sign-in succeeded, but your session could not be established. Please try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      const role = (sessionUser as { role?: unknown }).role;
      const destination = nextPath ?? getDashboardPathForRole(role);

      toast.success("Signed in successfully.");
      router.push(destination);
      router.refresh();
    } catch {
      const message = "We couldn't connect to the server. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const oauthCallbackURL = nextPath
    ? `/login?next=${encodeURIComponent(nextPath)}`
    : "/login";

  return (
    <Card className="overflow-hidden border-border/80 shadow-lg shadow-slate-200/40 dark:shadow-none">
      <CardHeader className="space-y-3 p-6 pb-2 sm:p-8 sm:pb-2">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
          <LogIn className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-brand">Welcome back</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.7rem]">Sign in to PixelMart</h1>
          <CardDescription className="text-sm leading-6 text-muted">
            Access your account to explore products and manage your marketplace experience.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-4 sm:p-8 sm:pt-4">
        {sessionPending ? (
          <div className="mb-5 flex items-center gap-2 rounded-lg border border-border bg-surface-muted/70 px-3 py-2.5 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Checking your session...
          </div>
        ) : null}

        {(formError ?? oauthErrorMessage) ? (
          <Alert variant="destructive" className="mb-5">
            <AlertDescription>{formError ?? oauthErrorMessage}</AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-5">
          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                }}
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                disabled={isSubmitting || isGooglePending}
                required
                className="h-11"
              />
              {fieldErrors.email ? (
                <p id="email-error" className="text-sm text-danger" role="status">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="password">Password</Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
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
                  aria-describedby={fieldErrors.password ? "password-error" : undefined}
                  disabled={isSubmitting || isGooglePending}
                  required
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-md text-muted-2 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  disabled={isSubmitting || isGooglePending}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p id="password-error" className="text-sm text-danger" role="status">
                  {fieldErrors.password}
                </p>
              ) : null}
            </div>

            <Button type="submit" className="h-11 w-full text-[15px]" size="lg" disabled={isSubmitting || isGooglePending || sessionPending}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Sign in
                </>
              )}
            </Button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <Separator className="w-full" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-surface px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-2">Or continue with</span>
            </div>
          </div>

          <GoogleAuthButton
            callbackURL={oauthCallbackURL}
            errorCallbackURL="/login?error=google_oauth_failed"
            disabled={isSubmitting || sessionPending}
            onPendingChange={setIsGooglePending}
          />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-3 border-t border-border bg-surface-muted/20 p-6 sm:px-8">
        <p className="text-sm text-muted">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-brand hover:text-brand-hover hover:underline">
            Create one
          </Link>
        </p>
        <p className="text-xs leading-5 text-muted-2">
          By signing in, you agree to use PixelMart responsibly and in accordance with marketplace policies.
        </p>
      </CardFooter>
    </Card>
  );
}
