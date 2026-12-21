"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Camera, Loader2, Trash2, UserCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthSession } from "@/hooks/use-auth-session";
import { getDashboardPathForRole } from "@/lib/auth-routes";
import { API_BASE_URL } from "@/lib/public-api";

type Profile = {
  id: string;
  name: string;
  email: string;
  role: "BUYER" | "SELLER" | "ADMIN";
  status: string;
  image: string | null;
  createdAt: string | null;
};


async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    cache: "no-store",
    ...init,
    headers: { Accept: "application/json", ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...(init?.headers ?? {}) },
  });
  const json = await res.json().catch(() => null) as { success?: boolean; message?: string; data?: T } | null;
  if (!res.ok || !json?.success) throw new Error(json?.message || `Request failed (${res.status})`);
  return json.data as T;
}

export function MyProfilePanel() {
  const { user, refetch } = useAuthSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarRemoving, setAvatarRemoving] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await api<Profile>("/api/users/me");
        if (cancelled) return;
        setProfile(data);
        setName(data.name || "");
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load profile.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);



  const dashboardHref = getDashboardPathForRole(user?.role ?? profile?.role ?? null);

  function onPickFile(file: File | null) {
    if (!file) return;
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be 2MB or smaller.");
      return;
    }
    setSelectedFile(file);
  }

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || saving) return;
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      toast.error("Name must be between 2 and 50 characters.");
      return;
    }
    setSaving(true);
    try {
      const updated = await api<Profile>("/api/users/me", { method: "PATCH", body: JSON.stringify({ name: trimmed }) });
      setProfile(updated);
      setName(updated.name);
      await refetch();
      toast.success("Profile updated successfully.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadAvatar() {
    if (!selectedFile || avatarUploading) return;
    setAvatarUploading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/me/avatar`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": selectedFile.type || "application/octet-stream",
          "x-file-name": selectedFile.name,
          Accept: "application/json",
        },
        body: selectedFile,
      });
      const json = await res.json().catch(() => null) as { success?: boolean; message?: string; data?: Profile } | null;
      if (!res.ok || !json?.success || !json.data) throw new Error(json?.message || "Failed to upload profile picture.");
      setProfile(json.data);
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
      await refetch();
      toast.success("Profile picture updated successfully.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to upload profile picture.");
    } finally {
      setAvatarUploading(false);
    }
  }

  async function removeAvatar() {
    if (!profile?.image || avatarRemoving) return;
    setAvatarRemoving(true);
    try {
      const updated = await api<Profile>("/api/users/me/avatar", { method: "DELETE" });
      setProfile(updated);
      setSelectedFile(null);
      if (fileRef.current) fileRef.current.value = "";
      await refetch();
      toast.success("Profile picture removed.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to remove profile picture.");
    } finally {
      setAvatarRemoving(false);
    }
  }



  if (loading) {
    return <div className="space-y-4"><Skeleton className="h-40 w-full" /><Skeleton className="h-72 w-full" /></div>;
  }
  if (error || !profile) {
    return <Alert variant="destructive"><AlertTitle>Could not load profile</AlertTitle><AlertDescription>{error ?? "Profile unavailable."}</AlertDescription></Alert>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">Account</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">My Profile</h1>
        <p className="mt-2 text-sm leading-6 text-muted">Manage your personal information and profile picture.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Profile picture</CardTitle>
            <CardDescription>Upload a clear JPG, PNG, or WebP image (max 2MB).</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-border bg-surface-muted text-muted shadow-sm">
                <Camera className="h-8 w-8" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm text-muted">Upload or remove your profile picture. Your photo appears only in the navbar.</p>
            </div>

            <div className="space-y-3">
              <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => onPickFile(e.target.files?.[0] ?? null)} />
              <Button type="button" variant="outline" className="w-full" onClick={() => fileRef.current?.click()} disabled={avatarUploading || avatarRemoving}>
                <Camera className="h-4 w-4" /> Choose image
              </Button>
              {selectedFile ? <p className="text-xs text-muted">Selected: <span className="font-medium text-foreground">{selectedFile.name}</span></p> : null}
              <div className="flex gap-2">
                <Button type="button" className="flex-1" onClick={() => void uploadAvatar()} disabled={!selectedFile || avatarUploading || avatarRemoving}>
                  {avatarUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {avatarUploading ? "Uploading..." : "Upload photo"}
                </Button>
                <Button type="button" variant="outline" onClick={() => void removeAvatar()} disabled={!profile.image || avatarUploading || avatarRemoving}>
                  {avatarRemoving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  <span className="sr-only sm:not-sr-only">Remove</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Profile settings</CardTitle>
            <CardDescription>Update your account settings.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={saveName} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Display name</Label>
                <div className="relative">
                  <UserCircle2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-2" />
                  <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} className="pl-10" maxLength={50} placeholder="Your display name" />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
                <Button type="submit" disabled={saving || avatarUploading || avatarRemoving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {saving ? "Saving..." : "Save changes"}
                </Button>
                <Link href={dashboardHref} className="text-sm font-medium text-brand hover:text-brand-hover">Back to dashboard</Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
