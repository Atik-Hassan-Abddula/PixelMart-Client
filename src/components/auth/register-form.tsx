"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, UserPlus } from "lucide-react";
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

type FieldErrors = {
  name?: string;
  email?: string;
  image?: string;
  password?: string;
  confirmPassword?: string;
};

function validatePassword(password: string): string | undefined {
  if (!password) return "Password is required.";
  if (password.length < 6) return "Password must be at least 6 characters long.";
  if (password.length > 128) return "Password cannot exceed 128 characters.";
  if (!/[A-Z]/.test(password)) return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must include at least one lowercase letter.";
  if (!/[0-9]/.test(password)) return "Password must include at least one number.";
  return undefined;
}

function validateImageUrl(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined; // optional field
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "Profile photo URL must start with http:// or https://.";
    }
    return undefined;
  } catch {
    return "Please enter a valid image URL.";
  }
}

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("error");
  const { isAuthenticated, isPending: sessionPending } = useAuthSession();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGooglePending, setIsGooglePending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (!sessionPending && isAuthenticated) {
      // If already authenticated, send to role dashboard (or home for unknown role).
      void (async () => {
        const sessionResult = await authClient.getSession();
        const role = (sessionResult.data?.user as { role?: unknown } | undefined)?.role;
        router.replace(getDashboardPathForRole(role));
      })();
    }
  }, [isAuthenticated, sessionPending, router]);

  const oauthErrorMessage =
    oauthError === "google_oauth_failed"
      ? "Google sign-up could not be completed. Please try again or use email and password."
      : oauthError
        ? "Sign-up could not be completed. Please try again."
        : null;

  const validate = () => {
    const errors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) errors.name = "Name is required.";
    else if (trimmedName.length < 2) errors.name = "Name must be at least 2 characters long.";
    else if (trimmedName.length > 50) errors.name = "Name cannot exceed 50 characters.";

    if (!trimmedEmail) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    const imageError = validateImageUrl(imageUrl);
    if (imageError) errors.image = imageError;

    const passwordError = validatePassword(password);
    if (passwordError) errors.password = passwordError;

    if (!confirmPassword) errors.confirmPassword = "Please confirm your password.";
    else if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    if (isSubmitting || isGooglePending) return;

    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const normalizedImage = imageUrl.trim();
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        ...(normalizedImage ? { image: normalizedImage } : {}),
        callbackURL: "/",
      });

      if (error) {
        const message =
          error.message ||
          (error.status === 409
            ? "An account with this email already exists."
            : "Unable to create your account. Please try again.");
        setFormError(message);
        toast.error(message);
        return;
      }

      const sessionResult = await authClient.getSession();
      const role = (sessionResult.data?.user as { role?: unknown } | undefined)?.role;
      const destination = getDashboardPathForRole(role);

      toast.success("Account created successfully. Welcome to PixelMart.");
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

  const setField = (key: keyof FieldErrors, value: string) => {
    if (key === "name") setName(value);
    if (key === "email") setEmail(value);
    if (key === "image") setImageUrl(value);
    if (key === "password") setPassword(value);
    if (key === "confirmPassword") setConfirmPassword(value);
    if (fieldErrors[key]) setFieldErrors((p) => ({ ...p, [key]: undefined }));
  };

  return (
    <Card className="overflow-hidden border-border/80 shadow-lg shadow-slate-200/40 dark:shadow-none">
      <CardHeader className="space-y-3 p-6 pb-2 sm:p-8 sm:pb-2">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand ring-1 ring-brand/10">
          <UserPlus className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm font-medium text-brand">Get started</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-[1.7rem]">Create your PixelMart account</h1>
          <CardDescription className="text-sm leading-6 text-muted">
            Join the marketplace to discover premium digital products. Seller and admin access are managed separately.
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
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setField("name", e.target.value)}
                aria-invalid={!!fieldErrors.name}
                aria-describedby={fieldErrors.name ? "name-error" : undefined}
                disabled={isSubmitting || isGooglePending}
                required
                maxLength={50}
                className="h-11"
              />
              {fieldErrors.name ? (
                <p id="name-error" className="text-sm text-danger" role="status">{fieldErrors.name}</p>
              ) : null}
            </div>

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
                onChange={(e) => setField("email", e.target.value)}
                aria-invalid={!!fieldErrors.email}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                disabled={isSubmitting || isGooglePending}
                required
                className="h-11"
              />
              {fieldErrors.email ? (
                <p id="email-error" className="text-sm text-danger" role="status">{fieldErrors.email}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="image">
                Profile photo URL <span className="font-normal text-muted-2">(optional)</span>
              </Label>
              <Input
                id="image"
                name="image"
                type="url"
                inputMode="url"
                autoComplete="photo"
                placeholder="https://example.com/your-photo.jpg"
                value={imageUrl}
                onChange={(e) => setField("image", e.target.value)}
                aria-invalid={!!fieldErrors.image}
                aria-describedby={fieldErrors.image ? "image-error" : "image-hint"}
                disabled={isSubmitting || isGooglePending}
                className="h-11"
              />
              <p id="image-hint" className="text-xs leading-5 text-muted-2">
                Use a direct image URL (https://). You can leave this blank for now.
              </p>
              {fieldErrors.image ? (
                <p id="image-error" className="text-sm text-danger" role="status">{fieldErrors.image}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={password}
                  onChange={(e) => setField("password", e.target.value)}
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby="password-hint password-error"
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
              <p id="password-hint" className="text-xs leading-5 text-muted-2">
                At least 6 characters, with one uppercase letter, one lowercase letter, and one number.
              </p>
              {fieldErrors.password ? (
                <p id="password-error" className="text-sm text-danger" role="status">{fieldErrors.password}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setField("confirmPassword", e.target.value)}
                  aria-invalid={!!fieldErrors.confirmPassword}
                  aria-describedby={fieldErrors.confirmPassword ? "confirmPassword-error" : undefined}
                  disabled={isSubmitting || isGooglePending}
                  required
                  className="h-11 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-md text-muted-2 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  aria-pressed={showConfirmPassword}
                  disabled={isSubmitting || isGooglePending}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {fieldErrors.confirmPassword ? (
                <p id="confirmPassword-error" className="text-sm text-danger" role="status">{fieldErrors.confirmPassword}</p>
              ) : null}
            </div>

            <Button type="submit" className="h-11 w-full text-[15px]" size="lg" disabled={isSubmitting || sessionPending}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Creating account...
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Create account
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
            callbackURL="/register"
            errorCallbackURL="/register?error=google_oauth_failed"
            disabled={isSubmitting || sessionPending}
            label="Continue with Google"
            onPendingChange={setIsGooglePending}
          />
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-3 border-t border-border bg-surface-muted/20 p-6 sm:px-8">
        <p className="text-sm text-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand hover:text-brand-hover hover:underline">
            Sign in
          </Link>
        </p>
        <p className="text-xs leading-5 text-muted-2">
          Public registration creates a buyer account. Seller/admin roles are assigned through controlled backend processes.
        </p>
      </CardFooter>
    </Card>
  );
}
