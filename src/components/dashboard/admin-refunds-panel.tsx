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
import {
  ApiError,
  approveRefund,
  getAdminRefunds,
  processRefund,
  rejectRefund,
  type AdminRefundRequest,
  type PaginatedRefunds,
  type RefundStatus,
} from "@/lib/public-api";

const PAGE_SIZE = 10;

function fmtMoney(n: number, currency: string) {
  const v = typeof n === "number" ? n : Number(n ?? 0);
  const safe = Number.isFinite(v) ? v : 0;
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currency || "USD" }).format(safe);
  } catch {
    return `$${safe.toFixed(2)}`;
  }
}

function fmtDate(v: string | null | undefined) {
  if (!v) return "-";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "-" : d.toLocaleString();
}

function shortId(id: string) {
  if (!id) return "-";
  return id.length > 12 ? `${id.slice(0, 8)}...${id.slice(-4)}` : id;
}

function refundStatusTone(status: RefundStatus): "neutral" | "brand" | "success" | "warning" | "danger" {
  switch (status) {
    case "PENDING":
      return "warning";
    case "APPROVED":
      return "brand";
    case "REJECTED":
      return "danger";
    case "PROCESSED":
      return "success";
    default:
      return "neutral";
  }
}

function isNotFoundOrConflict(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 404 || error.status === 409);
}

export function AdminRefundsPanel() {
  const [statusFilter, setStatusFilter] = useState<"" | RefundStatus>("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PaginatedRefunds<AdminRefundRequest>>({
    refunds: [],
    total: 0,
    currentPage: 1,
    totalPages: 1,
    pageSize: PAGE_SIZE,
  });

  const [actionPending, setActionPending] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const [confirmAction, setConfirmAction] = useState<null | { kind: "approve" | "process"; refund: AdminRefundRequest }>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminRefundRequest | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectReasonError, setRejectReasonError] = useState<string | null>(null);
  const rejectTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Reject modal: lock background scroll and focus the reason field while open.
  useEffect(() => {
    if (!rejectTarget) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    rejectTextareaRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [rejectTarget]);

  // Reject modal: close on Escape unless a request is in flight.
  useEffect(() => {
    if (!rejectTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || inFlightRef.current) return;
      event.preventDefault();
      setRejectTarget(null);
      setRejectReason("");
      setRejectReasonError(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [rejectTarget]);

  const load = useCallback(async (nextPage = page, nextStatus = statusFilter) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminRefunds({
        page: nextPage,
        limit: PAGE_SIZE,
        status: nextStatus || undefined,
      });
      setData({
        refunds: Array.isArray(res?.refunds) ? res.refunds : [],
        total: typeof res?.total === "number" ? res.total : 0,
        currentPage: typeof res?.currentPage === "number" && res.currentPage > 0 ? res.currentPage : nextPage,
        totalPages: Math.max(1, typeof res?.totalPages === "number" ? res.totalPages : 1),
        pageSize: typeof res?.pageSize === "number" ? res.pageSize : PAGE_SIZE,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error && e.message ? e.message : "Failed to load refund requests.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    const t = setTimeout(() => {
      void load(1, statusFilter);
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  function nextPageAfterStatusChange(): number {
    // When a status filter is active and the only row on a later page leaves the
    // filter, step back one page so the admin never lands on an empty page.
    if (statusFilter && data.refunds.length <= 1 && data.currentPage > 1) {
      return data.currentPage - 1;
    }
    return data.currentPage;
  }

  function clearRejectModal() {
    setRejectTarget(null);
    setRejectReason("");
    setRejectReasonError(null);
  }

  async function handleApprove(refund: AdminRefundRequest) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setActionPending(`approve:${refund.id}`);
    try {
      await approveRefund(refund.id);
      toast.success("Refund request approved.");
      setConfirmAction(null);
      await load(nextPageAfterStatusChange(), statusFilter);
    } catch (e: unknown) {
      const msg = e instanceof Error && e.message ? e.message : "Failed to approve refund request.";
      toast.error(msg);
      if (isNotFoundOrConflict(e)) {
        setConfirmAction(null);
        await load(nextPageAfterStatusChange(), statusFilter);
      }
    } finally {
      inFlightRef.current = false;
      setActionPending(null);
    }
  }

  async function handleReject() {
    if (!rejectTarget || inFlightRef.current) return;
    const reason = rejectReason.trim();
    if (!reason) {
      setRejectReasonError("Rejection reason is required.");
      return;
    }
    if (reason.length > 500) {
      setRejectReasonError("Rejection reason cannot exceed 500 characters.");
      return;
    }
    setRejectReasonError(null);
    inFlightRef.current = true;
    setActionPending(`reject:${rejectTarget.id}`);
    try {
      await rejectRefund(rejectTarget.id, reason);
      toast.success("Refund request rejected.");
      clearRejectModal();
      await load(nextPageAfterStatusChange(), statusFilter);
    } catch (e: unknown) {
      const msg = e instanceof Error && e.message ? e.message : "Failed to reject refund request.";
      toast.error(msg);
      if (isNotFoundOrConflict(e)) {
        clearRejectModal();
        await load(nextPageAfterStatusChange(), statusFilter);
      } else {
        setRejectReasonError(msg);
      }
    } finally {
      inFlightRef.current = false;
      setActionPending(null);
    }
  }

  async function handleProcess(refund: AdminRefundRequest) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setActionPending(`process:${refund.id}`);
    try {
      await processRefund(refund.id);
      toast.success("Refund processed. Order and payment marked as refunded.");
      setConfirmAction(null);
      await load(nextPageAfterStatusChange(), statusFilter);
    } catch (e: unknown) {
      const msg = e instanceof Error && e.message ? e.message : "Failed to process refund.";
      toast.error(msg);
      if (isNotFoundOrConflict(e)) {
        setConfirmAction(null);
        await load(nextPageAfterStatusChange(), statusFilter);
      }
    } finally {
      inFlightRef.current = false;
      setActionPending(null);
    }
  }

  const actionsBusy = actionPending !== null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle>Refund Requests</CardTitle>
              <CardDescription>
                Review buyer refund requests. Only pending requests can be approved or rejected, and only approved requests can be processed.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void load(data.currentPage, statusFilter)}
              disabled={loading || actionsBusy}
            >
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTitle>Stripe refunds are not sent automatically</AlertTitle>
            <AlertDescription>
              Processing a refund updates PixelMart&apos;s internal order and payment records only. It does not call the Stripe
              refund API — issue the actual Stripe refund separately from your Stripe dashboard.
            </AlertDescription>
          </Alert>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full sm:max-w-xs">
              <Label htmlFor="refund-status-filter">Status filter</Label>
              <select
                id="refund-status-filter"
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground"
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value as "" | RefundStatus);
                }}
              >
                <option value="">All</option>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
                <option value="PROCESSED">Processed</option>
              </select>
            </div>
          </div>

          {error ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load refund requests</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}

          {loading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : null}

          {!loading && !error && data.refunds.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border/80 bg-surface-muted/10 p-8 text-center">
              <p className="font-medium text-foreground">No refund requests found</p>
              <p className="mt-1 text-sm text-muted">There are no refund requests matching the selected filter.</p>
            </div>
          ) : null}

          {!loading && data.refunds.length > 0 ? (
            <div className="max-w-full overflow-x-auto overscroll-x-contain">
              <table className="w-full min-w-[980px] text-sm">
                <thead>
                  <tr className="border-b border-border/80 text-left text-muted-2">
                    <th className="py-2 pr-3 font-medium">Buyer</th>
                    <th className="py-2 pr-3 font-medium">Order</th>
                    <th className="py-2 pr-3 font-medium">Amount</th>
                    <th className="py-2 pr-3 font-medium">Reason</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 pr-3 font-medium">Requested</th>
                    <th className="py-2 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.refunds.map((r) => {
                    const approvePending = actionPending === `approve:${r.id}`;
                    const rejectPending = actionPending === `reject:${r.id}`;
                    const processPending = actionPending === `process:${r.id}`;
                    return (
                      <tr key={r.id} className="border-b border-border/60 align-top last:border-0">
                        <td className="py-3 pr-3">
                          <div className="font-medium text-foreground">{r.buyer?.name || "Unknown buyer"}</div>
                          <div className="mt-0.5 break-all text-xs text-muted-2">{r.buyer?.email || "-"}</div>
                        </td>
                        <td className="py-3 pr-3">
                          <span className="font-mono text-xs text-foreground" title={r.orderId}>{shortId(r.orderId)}</span>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-3 tabular-nums text-foreground">{fmtMoney(r.amount, r.currency)}</td>
                        <td className="py-3 pr-3">
                          <p className="max-w-[260px] break-words text-xs leading-5 text-muted">{r.reason}</p>
                        </td>
                        <td className="py-3 pr-3">
                          <Badge tone={refundStatusTone(r.status)}>{r.status}</Badge>
                          {r.status === "REJECTED" && r.rejectionReason ? (
                            <p className="mt-1 max-w-[200px] break-words text-xs leading-5 text-muted-2">
                              Rejection reason: {r.rejectionReason}
                            </p>
                          ) : null}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-3 text-muted">{fmtDate(r.createdAt)}</td>
                        <td className="py-3">
                          {r.status === "PENDING" ? (
                            <div className="flex flex-wrap gap-2">
                              <Button
                                size="sm"
                                disabled={actionsBusy}
                                onClick={() => setConfirmAction({ kind: "approve", refund: r })}
                              >
                                {approvePending ? "Approving..." : "Approve"}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-danger hover:text-danger"
                                disabled={actionsBusy}
                                onClick={() => {
                                  setRejectTarget(r);
                                  setRejectReason("");
                                  setRejectReasonError(null);
                                }}
                              >
                                {rejectPending ? "Rejecting..." : "Reject"}
                              </Button>
                            </div>
                          ) : r.status === "APPROVED" ? (
                            <Button
                              size="sm"
                              disabled={actionsBusy}
                              onClick={() => setConfirmAction({ kind: "process", refund: r })}
                            >
                              {processPending ? "Processing..." : "Process refund"}
                            </Button>
                          ) : (
                            <span className="text-xs text-muted">No actions</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-2">Total: {data.total}</p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={loading || data.currentPage <= 1}
                onClick={() => {
                  const p = Math.max(1, data.currentPage - 1);
                  setPage(p);
                  void load(p, statusFilter);
                }}
              >
                Previous
              </Button>
              <span className="text-xs text-muted">
                Page {data.currentPage} of {Math.max(1, data.totalPages)}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={loading || data.currentPage >= data.totalPages}
                onClick={() => {
                  const p = data.currentPage + 1;
                  setPage(p);
                  void load(p, statusFilter);
                }}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {rejectTarget ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="refund-reject-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            aria-label="Close dialog"
            onClick={() => {
              if (!inFlightRef.current) clearRejectModal();
            }}
          />
          <div className="pm-dialog-panel relative max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <h2 id="refund-reject-title" className="text-lg font-semibold tracking-tight text-foreground">
              Reject refund request?
            </h2>
            <p className="mt-2 break-words text-sm leading-6 text-muted">
              Reject the {fmtMoney(rejectTarget.amount, rejectTarget.currency)} refund request for order{" "}
              <span className="font-mono text-xs">{shortId(rejectTarget.orderId)}</span>. The buyer will see your rejection reason.
            </p>
            <div className="mt-4 space-y-2">
              <Label htmlFor="refund-reject-reason">Rejection reason *</Label>
              <textarea
                ref={rejectTextareaRef}
                id="refund-reject-reason"
                className="flex min-h-[100px] w-full min-w-0 rounded-md border border-input bg-surface px-3 py-2 text-sm text-foreground"
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  if (rejectReasonError) setRejectReasonError(null);
                }}
                maxLength={500}
                placeholder="Explain why this refund request was rejected..."
                disabled={actionsBusy}
                aria-invalid={rejectReasonError ? true : undefined}
                aria-describedby={rejectReasonError ? "refund-reject-error" : undefined}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                {rejectReasonError ? (
                  <p id="refund-reject-error" className="break-words text-xs text-danger" role="alert">
                    {rejectReasonError}
                  </p>
                ) : (
                  <span className="text-xs text-muted-2">Up to 500 characters.</span>
                )}
                <p className="ml-auto text-xs text-muted-2">{rejectReason.length}/500</p>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  if (!inFlightRef.current) clearRejectModal();
                }}
                disabled={actionsBusy}
              >
                Cancel
              </Button>
              <Button variant="destructive" onClick={() => void handleReject()} disabled={actionsBusy}>
                {actionPending === `reject:${rejectTarget.id}` ? "Rejecting..." : "Reject refund"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmAction?.kind === "approve"}
        title="Approve refund request?"
        description={
          confirmAction
            ? `Approve the ${fmtMoney(confirmAction.refund.amount, confirmAction.refund.currency)} refund request for order ${shortId(confirmAction.refund.orderId)}? The buyer will be notified. Processing the refund is a separate step.`
            : ""
        }
        confirmLabel="Approve"
        confirmingLabel="Approving..."
        confirming={!!confirmAction && actionPending === `approve:${confirmAction.refund.id}`}
        confirmVariant="default"
        onConfirm={() => {
          if (confirmAction) void handleApprove(confirmAction.refund);
        }}
        onCancel={() => {
          if (!inFlightRef.current) setConfirmAction(null);
        }}
      />

      <ConfirmDialog
        open={confirmAction?.kind === "process"}
        title="Process refund?"
        description={
          confirmAction
            ? `This will mark order ${shortId(confirmAction.refund.orderId)} and its payment as REFUNDED. It updates PixelMart's internal records only and does NOT send a refund through the Stripe API — issue the Stripe refund separately.`
            : ""
        }
        confirmLabel="Process refund"
        confirmingLabel="Processing..."
        confirming={!!confirmAction && actionPending === `process:${confirmAction.refund.id}`}
        confirmVariant="default"
        onConfirm={() => {
          if (confirmAction) void handleProcess(confirmAction.refund);
        }}
        onCancel={() => {
          if (!inFlightRef.current) setConfirmAction(null);
        }}
      />
    </div>
  );
}
