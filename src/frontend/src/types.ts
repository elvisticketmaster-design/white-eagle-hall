import type {
  AgeRestriction,
  Event as BackendEvent,
  EventRevenue as BackendEventRevenue,
  Order as BackendOrder,
  PriceTier as BackendPriceTier,
  RefundRequest as BackendRefundRequest,
  SalesDashboard as BackendSalesDashboard,
  EventId,
  OrderId,
  PaymentMethod,
  PaymentStatus,
  RefundId,
  RefundStatus,
} from "@/backend";

export type {
  AgeRestriction,
  PaymentMethod,
  PaymentStatus,
  RefundStatus,
  EventId,
  OrderId,
  RefundId,
};

export type Event = BackendEvent;
export type Order = BackendOrder;
export type RefundRequest = BackendRefundRequest;
export type PriceTier = BackendPriceTier;
export type SalesDashboard = BackendSalesDashboard;
export type EventRevenue = BackendEventRevenue;

export function formatAgeRestriction(age: AgeRestriction): string {
  switch (age) {
    case "eighteenPlus":
      return "18+";
    case "twentyOnePlus":
      return "21+";
    case "allAges":
      return "All Ages";
    default:
      return String(age);
  }
}

export function formatPrice(cents: bigint): string {
  const dollars = Number(cents) / 100;
  return `$${dollars.toFixed(2)}`;
}

export function formatPriceRange(tiers: PriceTier[]): string {
  if (!tiers.length) return "TBD";
  const prices = tiers.map((t) => Number(t.price));
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  if (min === max) return `$${(min / 100).toFixed(0)}`;
  return `$${(min / 100).toFixed(0)}–$${(max / 100).toFixed(0)}`;
}

export function formatEventDate(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatEventDateLong(ts: bigint): string {
  const ms = Number(ts / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
