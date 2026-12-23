"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { API_BASE_URL } from "@/lib/public-api";

type VerificationStatus = "PENDING" | "APPROVED" | "REJECTED";
type VerificationType = "INDIVIDUAL" | "BUSINESS";

type SafeUser = { id: string; name: string; email: string } | null;
type AdminVerification = {
  id: string;
  sellerId: string;
  status: VerificationStatus;
  verificationType: VerificationType;
  fullName: string;
  businessName: string | null;
  country: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  seller: SafeUser;
  reviewedBy: SafeUser;
};

type ListResponse = {
  verifications: AdminVerification[];
  total: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

function fmtDate(v: string | null | undefined) {
  if (!v) return "-";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString();
}

function statusTone(status: VerificationStatus) {
  if (status === "APPROVED") return "success" as const;
  if (status === "PENDING") return "warning" as const;
  return "danger" as const;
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

export function AdminSellerVerificationsPanel() {
  const [statusFilter, setStatusFilter] = useState<"" | VerificationStatus>("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ListResponse>({ verifications: [], total: 0, currentPage: 1, totalPages: 1, pageSize: 10 });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminVerification | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [actionPending, setActionPending] = useState<"approve" | "reject" | null>(null);
  const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectReasonError, setRejectReasonError] = useState<string | null>(null);
  const actionPendingRef = useRef(actionPending);
  useEffect(() => {
    actionPendingRef.current = actionPending;
  }, [actionPending]);

  // Detail dialog: lock background scroll while open and restore it on close.
  useEffect(() => {
    if (!selectedId) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedId]);

  // Detail dialog: close on Escape unless a review action is in flight.
  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || actionPendingRef.current) return;
      event.preventDefault();
      setSelectedId(null);
      setDetail(null);
      setDetailError(null);
      setRejectOpen(false);
      setConfirmApproveOpen(false);
      setRejectReason("");
      setRejectReasonError(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedId]);

  const load = useCallback(async (nextPage = page, nextStatus = statusFilter) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("limit", "10");
      if (nextStatus) params.set("status", nextStatus);
      const res = await api<ListResponse>(`/api/admin/seller-verifications?${params.toString()}`);
      setData({
        verifications: res.verifications ?? [],
        total: res.total ?? 0,
        currentPage: res.currentPage ?? 1,
        totalPages: res.totalPages ?? 1,
        pageSize: res.pageSize ?? 10,
      });
    } catch (e: unknown) {
      const err = e as Error & { status?: number };
      setError(err.message || "Failed to load seller verification requests.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  const loadDetail = useCallback(async (id: string) => {
    setDetailLoading(true);
    setDetailError(null);
    try {
      const res = await api<AdminVerification>(`/api/admin/seller-verifications/${id}`);
      setDetail(res);
    } catch (e: unknown) {
      const err = e as Error & { status?: number };
      const msg = err.status === 404 ? "This verification request was not found." : (err.message || "Failed to load verification details.");
      setDetailError(msg);
      if (err.status === 404) toast.error(msg);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { void load(1, statusFilter); }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  async function openDetail(id: string) {
    setSelectedId(id);
    setDetail(null);
    setDetailError(null);
    setRejectOpen(false);
    setConfirmApproveOpen(false);
    setRejectReason("");
    setRejectReasonError(null);
    await loadDetail(id);
  }

  function closeDetail() {
    if (actionPending) return;
    setSelectedId(null);
    setDetail(null);
    setDetailError(null);
    setRejectOpen(false);
    setConfirmApproveOpen(false);
    setRejectReason("");
    setRejectReasonError(null);
  }

  async function refreshAfterAction(id: string) {
    await Promise.all([load(data.currentPage, statusFilter), loadDetail(id)]);
  }

  async function handleApprove() {
    if (!detail || actionPending) return;
    setActionPending("approve");
    try {
      const updated = await api<AdminVerification>(`/api/admin/seller-verifications/${detail.id}/approve`, { method: "PATCH" });
      setDetail(updated);
      toast.success("Seller verification approved.");
      setConfirmApproveOpen(false);
      await load(data.currentPage, statusFilter);
    } catch (e: unknown) {
      const err = e as Error & { status?: number };
      const msg = err.message || "Failed to approve verification request.";
      toast.error(msg);
      if (err.status === 409 || err.status === 404) {
        // Conflict or missing - refresh to show current state.
        await refreshAfterAction(detail.id).catch(() => undefined);
      }
      if (err.status !== 409 && err.status !== 404) setDetailError(msg);
    } finally {
      setActionPending(null);
    }
  }

  async function handleReject() {
    if (!detail || actionPending) return;
    const reason = rejectReason.trim();
    if (!reason) { setRejectReasonError("Rejection reason is required."); return; }
    if (reason.length > 500) { setRejectReasonError("Rejection reason cannot exceed 500 characters."); return; }
    setRejectReasonError(null);
    setActionPending("reject");
    try {
      const updated = await api<AdminVerification>(`/api/admin/seller-verifications/${detail.id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      });
      setDetail(updated);
      toast.success("Seller verification rejected.");
      setRejectOpen(false);
      setRejectReason("");
      await load(data.currentPage, statusFilter);
    } catch (e: unknown) {
      const err = e as Error & { status?: number };
      const msg = err.message || "Failed to reject verification request.";
      toast.error(msg);
      if (err.status === 409 || err.status === 404) {
        await refreshAfterAction(detail.id).catch(() => undefined);
      }
      if (err.status !== 409 && err.status !== 404) setDetailError(msg);
    } finally {
      setActionPending(null);
    }
  }

  const canReview = detail?.status === "PENDING";

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>Seller Verification Management</CardTitle>
              <CardDescription>Review seller verification requests. Only PENDING requests can be approved or rejected.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => void load(data.currentPage, statusFilter)} disabled={loading || !!actionPending}>Refresh</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-xs">
              <Label htmlFor="sv-filter">Status filter</Label>
              <select id="sv-filter" className="mt-1 flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground" value={statusFilter} onChange={(e) => { setPage(1); setStatusFilter(e.target.value as "" | VerificationStatus); }}>
                <option value="">All</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          {error ? <Alert variant="destructive"><AlertTitle>Could not load requests</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : null}

          {loading ? (
            <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : null}

          {!loading && !error && data.verifications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-surface-muted/10 p-8 text-center">
              <p className="font-medium text-foreground">No verification requests found</p>
              <p className="mt-1 text-sm text-muted">There are no seller verification requests matching the selected filter.</p>
            </div>
          ) : null}

          {!loading && data.verifications.length > 0 ? (
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[860px] text-sm">
                <thead>
                  <tr className="border-b border-border/80 text-left text-muted-2">
                    <th className="py-2 pr-3 font-medium">Seller</th>
                    <th className="py-2 pr-3 font-medium">Email</th>
                    <th className="py-2 pr-3 font-medium">Type</th>
                    <th className="py-2 pr-3 font-medium">Country</th>
                    <th className="py-2 pr-3 font-medium">Submitted</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.verifications.map((v) => (
                    <tr key={v.id} className="border-b border-border/60 align-middle last:border-0">
                      <td className="py-3 pr-3 text-foreground">{v.seller?.name || "Unknown seller"}</td>
                      <td className="py-3 pr-3 text-muted">{v.seller?.email || "-"}</td>
                      <td className="py-3 pr-3 text-muted">{v.verificationType}</td>
                      <td className="py-3 pr-3 text-muted">{v.country}</td>
                      <td className="py-3 pr-3 text-muted">{fmtDate(v.submittedAt)}</td>
                      <td className="py-3 pr-3"><Badge tone={statusTone(v.status)}>{v.status}</Badge></td>
                      <td className="py-3">
                        <Button size="sm" variant="outline" onClick={() => void openDetail(v.id)} disabled={!!actionPending}>View details</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-2">Total: {data.total}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" disabled={loading || data.currentPage <= 1} onClick={() => { const p = Math.max(1, data.currentPage - 1); setPage(p); void load(p, statusFilter); }}>Previous</Button>
              <span className="text-xs text-muted">Page {data.currentPage} of {Math.max(1, data.totalPages)}</span>
              <Button size="sm" variant="outline" disabled={loading || data.currentPage >= data.totalPages} onClick={() => { const p = data.currentPage + 1; setPage(p); void load(p, statusFilter); }}>Next</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedId ? (
        <div className="fixed inset-0 z-[95] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="sv-detail-title">
          <div className="pm-dialog-panel max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-2xl border border-border bg-surface p-5 shadow-xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div>
                <h2 id="sv-detail-title" className="text-lg font-semibold text-foreground">Verification request details</h2>
                <p className="mt-1 text-sm text-muted">Review the seller&apos;s submitted information before taking action.</p>
              </div>
              <Button variant="ghost" size="sm" className="self-start" onClick={closeDetail} disabled={!!actionPending}>Close</Button>
            </div>

            {detailLoading ? <div className="mt-4 space-y-2"><Skeleton className="h-5 w-48" /><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" /></div> : null}
            {!detailLoading && detailError ? <div className="mt-4"><Alert variant="destructive"><AlertTitle>Error</AlertTitle><AlertDescription>{detailError}</AlertDescription></Alert></div> : null}

            {!detailLoading && detail ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone(detail.status)}>{detail.status}</Badge>
                  <span className="break-all text-xs text-muted-2">Request ID: <span className="font-mono">{detail.id}</span></span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Seller name</p><p className="mt-1 font-medium text-foreground">{detail.seller?.name || "Unknown seller"}</p></div>
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Seller email</p><p className="mt-1 font-medium text-foreground break-all">{detail.seller?.email || "-"}</p></div>
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Full name (submitted)</p><p className="mt-1 font-medium text-foreground">{detail.fullName}</p></div>
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Verification type</p><p className="mt-1 font-medium text-foreground">{detail.verificationType}</p></div>
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Business name</p><p className="mt-1 font-medium text-foreground">{detail.businessName || "-"}</p></div>
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Country</p><p className="mt-1 font-medium text-foreground">{detail.country}</p></div>
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Submitted at</p><p className="mt-1 font-medium text-foreground">{fmtDate(detail.submittedAt)}</p></div>
                  <div className="rounded-lg border border-border/80 bg-surface-muted/10 p-4 text-sm"><p className="text-muted-2">Reviewed at</p><p className="mt-1 font-medium text-foreground">{fmtDate(detail.reviewedAt)}</p></div>
                </div>

                {detail.status === "REJECTED" && detail.rejectionReason ? (
                  <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm">
                    <p className="font-medium text-foreground">Previous rejection reason</p>
                    <p className="mt-1 break-words text-muted">{detail.rejectionReason}</p>
                  </div>
                ) : null}

                {detail.status !== "PENDING" ? (
                  <Alert>
                    <AlertTitle>Request already reviewed</AlertTitle>
                    <AlertDescription>This request is {detail.status.toLowerCase()}. No further review actions are available.</AlertDescription>
                  </Alert>
                ) : null}

                {canReview ? (
                  <div className="flex flex-wrap gap-2 border-t border-border/80 pt-4">
                    <Button onClick={() => setConfirmApproveOpen(true)} disabled={!!actionPending}>Approve</Button>
                    <Button variant="outline" className="text-danger hover:text-danger" onClick={() => { setRejectOpen((v) => !v); setRejectReasonError(null); }} disabled={!!actionPending}>Reject</Button>
                  </div>
                ) : null}

                {canReview && rejectOpen ? (
                  <div className="space-y-3 rounded-xl border border-border/80 bg-surface-muted/10 p-4">
                    <div className="space-y-2">
                      <Label htmlFor="reject-reason">Rejection reason *</Label>
                      <textarea id="reject-reason" className="flex min-h-[100px] w-full min-w-0 rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground" value={rejectReason} onChange={(e) => { setRejectReason(e.target.value); if (rejectReasonError) setRejectReasonError(null); }} maxLength={500} placeholder="Explain why this verification request was rejected..." />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        {rejectReasonError ? <p className="text-xs text-danger">{rejectReasonError}</p> : <span />}
                        <p className={`text-xs ${rejectReason.length > 500 ? "text-danger" : "text-muted-2"}`}>{rejectReason.length}/500</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="destructive" className="h-auto min-h-10 whitespace-normal" onClick={() => void handleReject()} disabled={!!actionPending}>{actionPending === "reject" ? "Rejecting..." : "Confirm rejection"}</Button>
                      <Button variant="outline" onClick={() => { if (actionPending) return; setRejectOpen(false); setRejectReason(""); setRejectReasonError(null); }} disabled={!!actionPending}>Cancel</Button>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmApproveOpen && !!detail && detail.status === "PENDING"}
        title="Approve seller verification?"
        description="This will mark the verification request as approved. This action is recorded in the admin audit log."
        confirmLabel="Approve"
        confirmingLabel="Approving..."
        confirming={actionPending === "approve"}
        confirmVariant="default"
        onConfirm={() => void handleApprove()}
        onCancel={() => { if (!actionPending) setConfirmApproveOpen(false); }}
      />
    </div>
  );
}
