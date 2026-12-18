export type AppUserRole = "ADMIN" | "SELLER" | "BUYER";

export function getDashboardPathForRole(role: unknown): string {
  switch (role) {
    case "ADMIN":
      return "/dashboard/admin";
    case "SELLER":
      return "/dashboard/seller";
    case "BUYER":
      return "/dashboard/buyer";
    default:
      // Unknown/invalid roles must not receive privileged dashboard access.
      return "/";
  }
}
