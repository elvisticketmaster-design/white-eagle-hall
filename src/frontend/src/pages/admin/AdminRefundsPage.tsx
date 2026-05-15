import { RefundStatus } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  useAllRefundRequests,
  useUpdateRefundRequestStatus,
} from "@/hooks/useBackend";
import type { RefundRequest } from "@/types";
import { CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function refundStatusBadge(status: RefundStatus) {
  const variants: Record<string, { label: string; className: string }> = {
    pending: {
      label: "Pending",
      className: "border-muted-foreground/40 bg-muted/50 text-muted-foreground",
    },
    approved: {
      label: "Approved",
      className: "border-primary/40 bg-primary/10 text-primary",
    },
    denied: {
      label: "Denied",
      className: "border-destructive/40 bg-destructive/10 text-destructive",
    },
  };
  const v = variants[status as string] ?? variants.pending;
  return (
    <Badge
      variant="outline"
      className={`text-xs font-semibold ${v.className}`}
      data-ocid="admin.refunds_table.status_badge"
    >
      {v.label}
    </Badge>
  );
}

function formatTs(ts: bigint): string {
  return new Date(Number(ts / BigInt(1_000_000))).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function DenyModal({
  refund,
  open,
  onClose,
}: {
  refund: RefundRequest;
  open: boolean;
  onClose: () => void;
}) {
  const [comment, setComment] = useState("");
  const update = useUpdateRefundRequestStatus();

  const handleDeny = () => {
    update.mutate(
      {
        id: refund.id,
        status: RefundStatus.denied,
        adminComment: comment.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success("Refund request denied.");
          onClose();
        },
        onError: () => toast.error("Failed to deny request."),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="border-border bg-card"
        data-ocid="admin.refunds_table.deny_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display uppercase tracking-widest">
            Deny Refund Request
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Refund #{refund.id.toString()} &mdash; {refund.buyerEmail}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Admin Comment (optional)
            </Label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Reason for denial..."
              rows={3}
              className="border-input bg-background resize-none"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            data-ocid="admin.refunds_table.deny_dialog.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleDeny}
            disabled={update.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            data-ocid="admin.refunds_table.deny_dialog.confirm_button"
          >
            {update.isPending ? "Denying…" : "Deny Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function RefundRow({
  refund,
  index,
  onDeny,
}: {
  refund: RefundRequest;
  index: number;
  onDeny: (r: RefundRequest) => void;
}) {
  const update = useUpdateRefundRequestStatus();

  const handleApprove = () => {
    update.mutate(
      {
        id: refund.id,
        status: RefundStatus.approved,
        adminComment: null,
      },
      {
        onSuccess: () => toast.success("Refund approved."),
        onError: () => toast.error("Failed to approve refund."),
      },
    );
  };

  const isPending = (refund.status as string) === "pending";

  return (
    <tr
      data-ocid={`admin.refunds_table.item.${index}`}
      className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
    >
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
        #{refund.id.toString()}
      </td>
      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
        #{refund.orderId.toString()}
      </td>
      <td className="px-4 py-3 text-sm text-foreground">{refund.buyerEmail}</td>
      <td className="hidden px-4 py-3 text-sm text-muted-foreground max-w-[200px] md:table-cell">
        <p className="line-clamp-2">{refund.reason}</p>
      </td>
      <td className="hidden px-4 py-3 text-xs text-muted-foreground whitespace-nowrap sm:table-cell">
        {formatTs(refund.createdAt)}
      </td>
      <td className="px-4 py-3">{refundStatusBadge(refund.status)}</td>
      {refund.adminComment && (
        <td className="hidden px-4 py-3 text-xs text-muted-foreground max-w-[160px] lg:table-cell">
          <p className="line-clamp-2 italic">{refund.adminComment}</p>
        </td>
      )}
      {!refund.adminComment && (
        <td className="hidden px-4 py-3 lg:table-cell" />
      )}
      <td className="px-4 py-3">
        {isPending && (
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleApprove}
              disabled={update.isPending}
              className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10 text-xs font-semibold uppercase tracking-wider"
              data-ocid={`admin.refunds_table.approve_button.${index}`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approve
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onDeny(refund)}
              className="gap-1.5 border-destructive/40 text-destructive hover:bg-destructive/10 text-xs font-semibold uppercase tracking-wider"
              data-ocid={`admin.refunds_table.deny_button.${index}`}
            >
              <XCircle className="h-3.5 w-3.5" />
              Deny
            </Button>
          </div>
        )}
      </td>
    </tr>
  );
}

export function AdminRefundsPage() {
  const { data: refunds, isLoading } = useAllRefundRequests();
  const [denyTarget, setDenyTarget] = useState<RefundRequest | null>(null);

  const pending = (refunds ?? []).filter(
    (r) => (r.status as string) === "pending",
  ).length;

  return (
    <div data-ocid="admin.refunds.page" className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-black uppercase tracking-widest text-foreground">
          Refunds
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {pending > 0 ? (
            <>
              <span className="text-foreground font-semibold">{pending}</span>{" "}
              pending refund request{pending !== 1 ? "s" : ""}
            </>
          ) : (
            "All refund requests reviewed"
          )}
        </p>
      </div>

      <div
        data-ocid="admin.refunds_table"
        className="overflow-x-auto rounded-sm border border-border"
      >
        <table className="w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {[
                "Request ID",
                "Order ID",
                "Buyer Email",
                "Reason",
                "Submitted",
                "Status",
                "Comment",
                "Actions",
              ].map((h, i) => (
                <th
                  key={h}
                  className={`px-4 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground ${
                    i === 0 || i === 1 || i === 7
                      ? "text-left"
                      : i === 3
                        ? "hidden text-left md:table-cell"
                        : i === 4
                          ? "hidden text-left sm:table-cell"
                          : i === 6
                            ? "hidden text-left lg:table-cell"
                            : "text-left"
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
              Array.from({ length: 4 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                <tr
                  key={`skeleton-row-${i}`}
                  className="border-b border-border last:border-0"
                >
                  {
                    // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                    Array.from({ length: 8 }).map((_, j) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                      <td key={`skeleton-cell-${j}`} className="px-4 py-3">
                        <Skeleton className="h-4 w-20" />
                      </td>
                    ))
                  }
                </tr>
              ))
            ) : refunds?.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                  data-ocid="admin.refunds_table.empty_state"
                >
                  No refund requests.
                </td>
              </tr>
            ) : (
              (refunds ?? []).map((refund, i) => (
                <RefundRow
                  key={refund.id.toString()}
                  refund={refund}
                  index={i + 1}
                  onDeny={setDenyTarget}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {denyTarget && (
        <DenyModal
          refund={denyTarget}
          open={!!denyTarget}
          onClose={() => setDenyTarget(null)}
        />
      )}
    </div>
  );
}
