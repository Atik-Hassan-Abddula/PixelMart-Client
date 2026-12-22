"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

type GoogleAuthButtonProps = {
  /** Where to send the user after successful OAuth. Relative paths are resolved to the current frontend origin. */
  callbackURL: string;
  /** Where to return when OAuth fails. Relative paths are resolved to the current frontend origin. */
  errorCallbackURL?: string;
  /** Disables the button when the parent form is submitting. */
  disabled?: boolean;
  /** Optional label override. */
  label?: string;
  /** Called when OAuth starts/ends so parent can coordinate loading state. */
  onPendingChange?: (pending: boolean) => void;
};

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      focusable="false"
    >
      <path
        fill="#4285F4"
        d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.304-.98 2.41-2.084 3.152v2.62h3.373c1.974-1.818 3.114-4.497 3.114-7.676 0-.74-.067-1.452-.24-2.051Z"
      />
      <path
        fill="#34A853"
        d="M12.015 22c2.82 0 5.184-.935 6.912-2.53l-3.373-2.62c-.935.627-2.131.998-3.539.998-2.723 0-5.03-1.84-5.854-4.312H2.676v2.706A9.997 9.997 0 0 0 12.015 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.161 13.536A6.01 6.01 0 0 1 5.848 11.7c0-.637.11-1.254.313-1.836V7.158H2.676A9.997 9.997 0 0 0 1.615 11.7c0 1.614.386 3.142 1.061 4.542l3.485-2.706Z"
      />
      <path
        fill="#EA4335"
        d="M12.015 5.952c1.534 0 2.91.527 3.994 1.563l2.996-2.996C17.195 2.797 14.83 1.8 12.015 1.8A9.997 9.997 0 0 0 2.676 7.158l3.485 2.706c.824-2.472 3.131-4.312 5.854-4.312Z"
      />
    </svg>
  );
}

function resolveFrontendUrl(pathOrUrl: string): string {
  // Preserve already-absolute URLs.
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;

  const safePath = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  // Prefer explicit frontend URL config when available; fall back to current browser origin.
  const configuredOrigin = (process.env.NEXT_PUBLIC_CLIENT_URL || process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
  if (configuredOrigin && /^https?:\/\//i.test(configuredOrigin)) {
    return `${configuredOrigin}${safePath}`;
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}${safePath}`;
  }
  return safePath;
}

export function GoogleAuthButton({
  callbackURL,
  errorCallbackURL = "/login?error=google_oauth_failed",
  disabled = false,
  label = "Continue with Google",
  onPendingChange,
}: GoogleAuthButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (isLoading || disabled) return;

    setIsLoading(true);
    onPendingChange?.(true);
    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: resolveFrontendUrl(callbackURL),
        errorCallbackURL: resolveFrontendUrl(errorCallbackURL),
      });

      // On success, Better Auth redirects the browser to the provider.
      // If we get here with an error, surface it and reset state.
      const error = result?.error;
      if (error) {
        const message =
          error.message ||
          "Google sign-in is not available right now. Please try again or use email and password.";
        toast.error(message);
        setIsLoading(false);
        onPendingChange?.(false);
        return;
      }

      // Defensive reset: if no redirect occurred, don't leave the UI stuck.
      setIsLoading(false);
      onPendingChange?.(false);
    } catch {
      toast.error(
        "We couldn't start Google sign-in. Please check your connection and try again."
      );
      setIsLoading(false);
      onPendingChange?.(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      size="lg"
      onClick={handleGoogleSignIn}
      disabled={disabled || isLoading}
      aria-label={label}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <GoogleIcon className="h-4 w-4" />
      )}
      {isLoading ? "Connecting to Google..." : label}
    </Button>
  );
}
