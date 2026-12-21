import { API_BASE_URL } from "@/lib/public-api";

export function resolveAvatarSrc(image: string | null | undefined, userId: string): string | null {
  if (typeof image !== "string") return null;
  const value = image.trim();
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  // Stored as storage reference (GridFS storageId) or legacy relative path.
  if (value.startsWith("/")) return `${API_BASE_URL}${value}`;
  return `${API_BASE_URL}/api/users/${encodeURIComponent(userId)}/avatar`;
}
