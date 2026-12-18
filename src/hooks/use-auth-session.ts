"use client";

import { authClient } from "@/lib/auth-client";

export type AppUserRole = "ADMIN" | "SELLER" | "BUYER";

export type AuthUserView = {
  id: string;
  name: string;
  email: string;
  role: AppUserRole | null;
  status: "ACTIVE" | "BLOCKED" | string;
  image?: string | null;
};

function normalizeRole(role: unknown): AppUserRole | null {
  if (role === "ADMIN" || role === "SELLER" || role === "BUYER") {
    return role;
  }
  // Unknown/invalid roles do not get role-based dashboard access.
  return null;
}

export function useAuthSession() {
  const { data, isPending, error, refetch } = authClient.useSession();

  const user: AuthUserView | null = data?.user
    ? {
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: normalizeRole((data.user as { role?: unknown }).role),
        status:
          typeof (data.user as { status?: unknown }).status === "string"
            ? ((data.user as { status?: string }).status as string)
            : "ACTIVE",
        image: data.user.image,
      }
    : null;

  return {
    session: data?.session ?? null,
    user,
    isAuthenticated: !!user,
    isPending,
    error,
    refetch,
  };
}
