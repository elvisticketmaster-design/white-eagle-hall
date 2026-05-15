import { PaymentMethod } from "@/backend";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAllOrders,
  useConfirmCryptoPayment,
  useEvents,
} from "@/hooks/useBackend";
import type { EventId, Order, PaymentStatus } from "@/types";
import { CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function paymentStatusBadge(status: PaymentStatus) {
  const variants: Record<string, { label: string; className: string }> = {
    pending: {
      label: "Pending",
      className: "border-muted-foreground/40 bg-muted/50 text-muted-foreground",
    },
    confirmed: {
      label: "Confirmed",
      className: "border-primary/40 bg-primary/10 text-primary",
    },
    failed: {
      label: "Failed",
      className: "border-destructive/40 bg-destructive/10 text-destructive",
    },
    refunded: {
      label: "Refunded",
      className: "border-muted-foreground/30 bg-muted/30 text-muted-foreground",
    },
  };
  const v = variants[status as string] ?? variants.pending;
  return (
    <Badge
      variant="outline"
      className={`text-xs font-semibold ${v.className}`}
      data-ocid="admin.orders_table.payment_status_badge"
    >
      {v.label}
    </Badge>
  );
}

function formatAmount(cents: bigint): string {
  return `$${(Number(cents) / 100).toFixed(2)}`;
}

function formatTs(ts: bigint): string {
  return new Date(Number(ts / BigInt(1_000_000))).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function paymentMethodLabel(m: PaymentMethod): string {
  if (m === PaymentMethod.stripe) return "Card";
  if (m === PaymentMethod.ethCrypto) return "ETH";
  if (m === PaymentMethod.btcCrypto) return "BTC";
  return String(m);
}

function ConfirmCryptoModal({
  order,
  open,
  onClose,
}: {
  order: Order;
  open: boolean;
  onClose: () => void;
}) {
  const [txHash, setTxHash] = useState("");
  const confirm = useConfirmCryptoPayment();

  const handleConfirm = () => {
    confirm.mutate(
      { orderId: order.id, txHash },
      {
        onSuccess: () => {
          toast.success("Payment confirmed.");
          onClose();
        },
        onError: () => toast.error("Failed to confirm payment."),
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="border-border bg-card"
        data-ocid="admin.orders_table.confirm_payment_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display uppercase tracking-widest">
            Confirm Crypto Payment
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Order #{order.id.toString()} &mdash; {order.buyerName} &mdash;{" "}
            {formatAmount(order.totalAmount)}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Transaction Hash (optional)
            </Label>
            <Input
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              placeholder="0x..."
              className="border-input bg-background font-mono text-sm"
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            data-ocid="admin.orders_table.confirm_payment_dialog.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            disabled={confirm.isPending}
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-ocid="admin.orders_table.confirm_payment_dialog.confirm_button"
          >
            {confirm.isPending ? "Confirming…" : "Confirm Payment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminOrdersPage() {
  const { data: orders, isLoading } = useAllOrders();
  const { data: events } = useEvents();
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [confirmOrder, setConfirmOrder] = useState<Order | null>(null);

  const isCryptoPending = (o: Order) =>
    (o.paymentMethod === PaymentMethod.ethCrypto ||
      o.paymentMethod === PaymentMethod.btcCrypto) &&
    (o.paymentStatus as string) === "pending";

  const filtered =
    eventFilter === "all"
      ? (orders ?? [])
      : (orders ?? []).filter((o) => o.eventId.toString() === eventFilter);

  const getEventTitle = (eventId: EventId) =>
    events?.find((e) => e.id === eventId)?.title ?? `Event #${eventId}`;

  const getTierName = (order: Order) => {
    const event = events?.find((e) => e.id === order.eventId);
    return (
      event?.priceTiers[Number(order.tierId)]?.name ?? `Tier ${order.tierId}`
    );
  };

  return (
    <div data-ocid="admin.orders.page" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-black uppercase tracking-widest text-foreground">
            Orders
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filtered.length} order{filtered.length !== 1 ? "s" : ""}{" "}
            {eventFilter !== "all" ? "for this event" : "total"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select value={eventFilter} onValueChange={setEventFilter}>
            <SelectTrigger
              className="w-48 border-input bg-background text-sm"
              data-ocid="admin.orders_table.event_filter"
            >
              <SelectValue placeholder="All Events" />
            </SelectTrigger>
            <SelectContent className="border-border bg-popover">
              <SelectItem value="all">All Events</SelectItem>
              {(events ?? []).map((e) => (
                <SelectItem key={e.id.toString()} value={e.id.toString()}>
                  {e.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div
        data-ocid="admin.orders_table"
        className="overflow-x-auto rounded-sm border border-border"
      >
        <table className="w-full min-w-[900px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {[
                "Order ID",
                "Event",
                "Buyer",
                "Qty",
                "Tier",
                "Amount",
                "Method",
                "Status",
                "Ticket Code",
                "Date",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
              Array.from({ length: 5 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                <tr
                  key={`skeleton-row-${i}`}
                  className="border-b border-border last:border-0"
                >
                  {
                    // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                    Array.from({ length: 11 }).map((_, j) => (
                      // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                      <td key={`skeleton-cell-${j}`} className="px-3 py-3">
                        <Skeleton className="h-4 w-16" />
                      </td>
                    ))
                  }
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                  data-ocid="admin.orders_table.empty_state"
                >
                  No orders found.
                </td>
              </tr>
            ) : (
              filtered.map((order, i) => (
                <tr
                  key={order.id.toString()}
                  data-ocid={`admin.orders_table.item.${i + 1}`}
                  className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                    #{order.id.toString()}
                  </td>
                  <td className="px-3 py-3">
                    <span className="line-clamp-1 max-w-[140px] font-medium text-foreground">
                      {getEventTitle(order.eventId)}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {order.buyerName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {order.buyerEmail}
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center tabular-nums">
                    {order.quantity.toString()}
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">
                    {getTierName(order)}
                  </td>
                  <td className="px-3 py-3 tabular-nums font-medium text-foreground">
                    {formatAmount(order.totalAmount)}
                  </td>
                  <td className="px-3 py-3">
                    <Badge variant="outline" className="border-border text-xs">
                      {paymentMethodLabel(order.paymentMethod)}
                    </Badge>
                  </td>
                  <td className="px-3 py-3">
                    {paymentStatusBadge(order.paymentStatus)}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs text-muted-foreground">
                    {order.ticketCode}
                  </td>
                  <td className="px-3 py-3 text-xs text-muted-foreground whitespace-nowrap">
                    {formatTs(order.createdAt)}
                  </td>
                  <td className="px-3 py-3">
                    {isCryptoPending(order) && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10 text-xs font-semibold uppercase tracking-wider whitespace-nowrap"
                        onClick={() => setConfirmOrder(order)}
                        data-ocid={`admin.orders_table.confirm_payment_button.${i + 1}`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Confirm
                      </Button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {confirmOrder && (
        <ConfirmCryptoModal
          order={confirmOrder}
          open={!!confirmOrder}
          onClose={() => setConfirmOrder(null)}
        />
      )}
    </div>
  );
}
