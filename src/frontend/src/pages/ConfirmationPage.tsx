import { PaymentMethod, PaymentStatus } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvent, useOrder } from "@/hooks/useBackend";
import type { EventId, OrderId } from "@/types";
import { formatEventDateLong, formatPrice } from "@/types";
import { Link, useSearch } from "@tanstack/react-router";
import { CheckCircle2, Clock, Ticket } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export function ConfirmationPage() {
  const search = useSearch({ strict: false }) as { orderId?: string };
  const orderId = search.orderId ? (BigInt(search.orderId) as OrderId) : null;

  const { data: order, isLoading: orderLoading } = useOrder(orderId);
  const eventId = order ? (order.eventId as EventId) : null;
  const { data: event, isLoading: eventLoading } = useEvent(eventId);

  const isLoading = orderLoading || eventLoading;
  const isCrypto =
    order?.paymentMethod === PaymentMethod.ethCrypto ||
    order?.paymentMethod === PaymentMethod.btcCrypto;
  const isPending = order?.paymentStatus === PaymentStatus.pending;
  const isConfirmed = order?.paymentStatus === PaymentStatus.confirmed;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-12 px-4">
        <div className="max-w-lg mx-auto space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!order || !event) {
    return (
      <div
        data-ocid="confirmation.error_state"
        className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4"
      >
        <Ticket className="h-12 w-12 text-muted-foreground" />
        <h2 className="font-display text-2xl font-bold text-foreground">
          Order not found
        </h2>
        <p className="text-muted-foreground text-sm text-center">
          We couldn't find this order. Please check your email for confirmation.
        </p>
        <Button asChild>
          <Link to="/">Back to Events</Link>
        </Button>
      </div>
    );
  }

  const tier = event.priceTiers.find((_, i) => BigInt(i) === order.tierId);

  return (
    <div
      data-ocid="confirmation.page"
      className="min-h-screen bg-background py-12 px-4"
    >
      <div className="max-w-lg mx-auto">
        {/* Status banner */}
        <div
          className={`rounded-xl p-5 mb-6 flex items-start gap-4 ${
            isConfirmed
              ? "bg-primary/10 border border-primary/30"
              : "bg-muted/50 border border-border"
          }`}
        >
          {isConfirmed ? (
            <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
          ) : (
            <Clock className="h-6 w-6 text-muted-foreground shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-semibold text-foreground">
              {isConfirmed
                ? "Payment Confirmed"
                : "Awaiting Payment Confirmation"}
            </p>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isConfirmed
                ? "Show this QR code at the door."
                : isCrypto
                  ? "Pending crypto payment confirmation. Allow up to 24 hours."
                  : isPending
                    ? "Your payment is being processed."
                    : ""}
            </p>
          </div>
        </div>

        {/* Event info */}
        <div className="bg-card border border-border rounded-xl p-6 mb-6">
          <Badge
            variant="outline"
            className="text-primary border-primary/40 mb-3"
          >
            {event.genre}
          </Badge>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">
            {event.title}
          </h1>
          <p className="text-muted-foreground text-sm">
            {formatEventDateLong(event.date)} · Doors {event.doorsTime} · Show{" "}
            {event.showTime}
          </p>
          <div className="mt-4 pt-4 border-t border-border grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-muted-foreground">Tickets</p>
              <p className="font-medium text-foreground">
                {String(order.quantity)} × {tier?.name ?? "General"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Total Paid</p>
              <p className="font-medium text-foreground">
                {formatPrice(order.totalAmount)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Buyer</p>
              <p className="font-medium text-foreground">{order.buyerName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Payment</p>
              <p className="font-medium text-foreground">
                {order.paymentMethod === PaymentMethod.stripe
                  ? "Card"
                  : order.paymentMethod === PaymentMethod.ethCrypto
                    ? "ETH"
                    : "BTC"}
              </p>
            </div>
          </div>
        </div>

        {/* Ticket code + QR */}
        <div
          data-ocid="confirmation.ticket_card"
          className="bg-card border border-border rounded-xl p-6 mb-6 flex flex-col items-center gap-5"
        >
          <Ticket className="h-7 w-7 text-primary" />
          <div className="text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Ticket Code
            </p>
            <p
              data-ocid="confirmation.ticket_code"
              className="font-mono text-lg font-bold text-foreground tracking-widest"
            >
              {order.ticketCode}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <div className="bg-white p-2 rounded-lg">
              <QRCodeSVG value={order.ticketCode} size={172} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            {isConfirmed
              ? "Present this QR code at the door for entry."
              : "This ticket is pending payment confirmation."}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button asChild variant="outline" className="flex-1">
            <Link to="/">Back to Events</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="flex-1"
            data-ocid="confirmation.refund_link"
          >
            <Link to="/refund" search={{ ticketCode: order.ticketCode }}>
              Request a Refund
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
