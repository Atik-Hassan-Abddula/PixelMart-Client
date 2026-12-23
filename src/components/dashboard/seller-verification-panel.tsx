"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, Clock3, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { API_BASE_URL } from "@/lib/public-api";

type VerificationStatus = "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED";
type VerificationType = "INDIVIDUAL" | "BUSINESS";

type Verification = {
  id: string;
  status: Exclude<VerificationStatus, "NOT_SUBMITTED">;
  verificationType: VerificationType;
  fullName: string;
  businessName: string | null;
  country: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

type MyVerificationResponse = { status: VerificationStatus; verification: Verification | null };

function fmtDate(v: string | null | undefined) {
  if (!v) return "-";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString();
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (json && typeof json.message === "string" && json.message) || `Request failed (${res.status})`;
    throw Object.assign(new Error(msg), { status: res.status });
  }
  return (json?.data ?? json) as T;
}

export function SellerVerificationPanel() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<MyVerificationResponse | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ verificationType: "INDIVIDUAL" as VerificationType, fullName: "", businessName: "", country: "" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const result = await api<MyVerificationResponse>("/api/seller-verifications/me");
      setData(result);
      if (result.status === "REJECTED" || result.status === "NOT_SUBMITTED") {
        // keep form closed by default; user chooses apply/reapply
      } else {
        setShowForm(false);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load verification status.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => { void load(); }, 0);
    return () => clearTimeout(t);
  }, []);

  function validate() {
    const errs: Record<string, string> = {};
    if (!form.fullName.trim()) errs.fullName = "Full name is required.";
    if (form.fullName.trim().length > 120) errs.fullName = "Full name cannot exceed 120 characters.";
    if (!form.country.trim() || form.country.trim().length < 2) errs.country = "Country is required.";
    if (form.country.trim().length > 80) errs.country = "Country cannot exceed 80 characters.";
    if (form.verificationType === "BUSINESS" && !form.businessName.trim()) errs.businessName = "Business name is required for business verification.";
    if (form.businessName.trim().length > 160) errs.businessName = "Business name cannot exceed 160 characters.";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;
    if (!validate()) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api<Verification>("/api/seller-verifications", {
        method: "POST",
        body: JSON.stringify({
          verificationType: form.verificationType,
          fullName: form.fullName.trim(),
          country: form.country.trim(),
          ...(form.businessName.trim() ? { businessName: form.businessName.trim() } : {}),
        }),
      });
      toast.success("Verification request submitted successfully.");
      setShowForm(false);
      setForm({ verificationType: "INDIVIDUAL", fullName: "", businessName: "", country: "" });
      setFieldErrors({});
      await load();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to submit verification request.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  }

  const status = data?.status ?? "NOT_SUBMITTED";
  const v = data?.verification ?? null;
  const canApply = status === "NOT_SUBMITTED";
  const canReapply = status === "REJECTED";

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-brand" /> Seller Verification</CardTitle>
              <CardDescription>Verify your seller identity to build trust. Verification is reviewed by an admin.</CardDescription>
            </div>
            {!loading ? (
              <Badge tone={status === "APPROVED" ? "success" : status === "PENDING" ? "warning" : status === "REJECTED" ? "danger" : "neutral"}>
                {status === "NOT_SUBMITTED" ? "NOT SUBMITTED" : status}
              </Badge>
            ) : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="space-y-3"><Skeleton className="h-20 w-full" /><Skeleton className="h-10 w-40" /></div>
          ) : null}

          {!loading && error ? (
            <Alert variant="destructive"><AlertTitle>Could not load verification</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>
          ) : null}

          {!loading && !error && status === "NOT_SUBMITTED" ? (
            <div className="rounded-xl border border-border/80 bg-surface-muted/10 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-brand-soft p-2 text-brand"><BadgeCheck className="h-5 w-5" /></div>
                <div className="space-y-2">
                  <p className="font-medium text-foreground">Get verified as a seller</p>
                  <p className="text-sm text-muted">Submit your details for admin review. Once approved, your verification status will be marked as verified in your dashboard.</p>
                  <Button onClick={() => setShowForm(true)} disabled={showForm}>Apply for Verification</Button>
                </div>
              </div>
            </div>
          ) : null}

          {!loading && !error && status === "PENDING" && v ? (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-amber-500/10 p-2 text-amber-600 dark:text-amber-400"><Clock3 className="h-5 w-5" /></div>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">Application submitted — pending review</p>
                  <p className="text-sm text-muted">Your verification request has been received. An admin will review it. You cannot submit another request while this one is pending.</p>
                  <p className="text-xs text-muted-2">Submitted: {fmtDate(v.submittedAt)}</p>
                </div>
              </div>
            </div>
          ) : null}

          {!loading && !error && status === "APPROVED" && v ? (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-emerald-500/10 p-2 text-emerald-600 dark:text-emerald-400"><BadgeCheck className="h-5 w-5" /></div>
                <div className="space-y-1">
                  <p className="font-medium text-foreground">Seller verified</p>
                  <p className="text-sm text-muted">Your seller verification has been approved.</p>
                  <p className="text-xs text-muted-2">Approved: {fmtDate(v.reviewedAt)}</p>
                </div>
              </div>
            </div>
          ) : null}

          {!loading && !error && status === "REJECTED" && v ? (
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-red-500/10 p-2 text-red-600 dark:text-red-400"><XCircle className="h-5 w-5" /></div>
                <div className="space-y-2">
                  <p className="font-medium text-foreground">Verification rejected</p>
                  <p className="text-sm text-muted">Your previous request was not approved. Please review the reason and submit a corrected application.</p>
                  <div className="rounded-md border border-red-500/20 bg-surface/60 px-3 py-2 text-sm text-foreground">
                    <span className="font-medium">Reason: </span><span className="break-words">{v.rejectionReason || "No reason provided."}</span>
                  </div>
                  <p className="text-xs text-muted-2">Reviewed: {fmtDate(v.reviewedAt)}</p>
                  <Button variant="outline" onClick={() => setShowForm(true)} disabled={showForm}>Reapply</Button>
                </div>
              </div>
            </div>
          ) : null}

          {!loading && !error && v ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Full name</p><p className="mt-1 font-medium text-foreground">{v.fullName}</p></div>
              <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Verification type</p><p className="mt-1 font-medium text-foreground">{v.verificationType}</p></div>
              <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Business name</p><p className="mt-1 font-medium text-foreground">{v.businessName || "-"}</p></div>
              <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Country</p><p className="mt-1 font-medium text-foreground">{v.country}</p></div>
            </div>
          ) : null}

          {!loading && !error && showForm && (canApply || canReapply) ? (
            <form onSubmit={submit} className="space-y-4 rounded-xl border border-border/80 bg-surface p-5">
              <div>
                <p className="font-medium text-foreground">{canReapply ? "Submit corrected verification request" : "Verification application"}</p>
                <p className="mt-1 text-sm text-muted">Provide accurate information. The admin will review your request.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sv-type">Verification type *</Label>
                  <select id="sv-type" className="flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground" value={form.verificationType} onChange={(e) => setForm((f) => ({ ...f, verificationType: e.target.value as VerificationType }))}>
                    <option value="INDIVIDUAL">Individual</option>
                    <option value="BUSINESS">Business</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sv-country">Country *</Label>
                  <Input id="sv-country" value={form.country} onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))} maxLength={80} placeholder="e.g. Bangladesh" aria-invalid={!!fieldErrors.country} />
                  {fieldErrors.country ? <p className="text-xs text-danger">{fieldErrors.country}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sv-fullname">Full name *</Label>
                  <Input id="sv-fullname" value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} maxLength={120} placeholder="Your legal/full name" aria-invalid={!!fieldErrors.fullName} />
                  {fieldErrors.fullName ? <p className="text-xs text-danger">{fieldErrors.fullName}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sv-business">Business name {form.verificationType === "BUSINESS" ? "*" : "(optional)"}</Label>
                  <Input id="sv-business" value={form.businessName} onChange={(e) => setForm((f) => ({ ...f, businessName: e.target.value }))} maxLength={160} placeholder={form.verificationType === "BUSINESS" ? "Business name" : "Optional"} aria-invalid={!!fieldErrors.businessName} />
                  {fieldErrors.businessName ? <p className="text-xs text-danger">{fieldErrors.businessName}</p> : null}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit for review"}</Button>
                <Button type="button" variant="outline" disabled={submitting} onClick={() => { setShowForm(false); setFieldErrors({}); }}>Cancel</Button>
              </div>
            </form>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
