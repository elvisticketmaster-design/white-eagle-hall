import { createActor } from "@/backend";
import type {
  AgeRestriction,
  Event,
  EventId,
  Order,
  OrderId,
  PaymentMethod,
  PaymentStatus,
  PriceTier,
  RefundId,
  RefundRequest,
  RefundStatus,
  SalesDashboard,
} from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useActorInstance() {
  return useActor(createActor);
}

export function useEvents() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Event[]>({
    queryKey: ["events"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEvent(id: EventId | null) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Event | null>({
    queryKey: ["event", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getEvent(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useOrder(id: OrderId | null) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Order | null>({
    queryKey: ["order", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getOrder(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useOrderByTicketCode(code: string | null) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Order | null>({
    queryKey: ["order-by-code", code],
    queryFn: async () => {
      if (!actor || !code) return null;
      return actor.getOrderByTicketCode(code);
    },
    enabled: !!actor && !isFetching && !!code,
  });
}

export function useRefundRequestStatus(id: RefundId | null) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<RefundRequest | null>({
    queryKey: ["refund-status", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) return null;
      return actor.getRefundRequestStatus(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useIsStripeConfigured() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<boolean>({
    queryKey: ["stripe-configured"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isStripeConfigured();
    },
    enabled: !!actor && !isFetching,
  });
}

// Admin queries
export function useAllOrders() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Order[]>({
    queryKey: ["all-orders"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllOrders();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEventOrders(eventId: EventId | null) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Order[]>({
    queryKey: ["event-orders", eventId?.toString()],
    queryFn: async () => {
      if (!actor || eventId === null) return [];
      return actor.getOrdersForEvent(eventId);
    },
    enabled: !!actor && !isFetching && eventId !== null,
  });
}

export function useAllRefundRequests() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<RefundRequest[]>({
    queryKey: ["all-refunds"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllRefundRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSalesDashboard() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<SalesDashboard | null>({
    queryKey: ["sales-dashboard"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getSalesDashboard();
    },
    enabled: !!actor && !isFetching,
  });
}

// Mutations
export function useCreateOrder() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      eventId: EventId;
      buyerName: string;
      buyerEmail: string;
      buyerPhone: string;
      quantity: bigint;
      tierId: bigint;
      paymentMethod: PaymentMethod;
    }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.createOrder(
        args.eventId,
        args.buyerName,
        args.buyerEmail,
        args.buyerPhone,
        args.quantity,
        args.tierId,
        args.paymentMethod,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-orders"] });
    },
  });
}

export function useSubmitRefundRequest() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      orderId: OrderId;
      reason: string;
      buyerEmail: string;
    }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.submitRefundRequest(
        args.orderId,
        args.reason,
        args.buyerEmail,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-refunds"] });
    },
  });
}

export function useConfirmCryptoPayment() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { orderId: OrderId; txHash: string }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.confirmCryptoPayment(args.orderId, args.txHash);
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["order", vars.orderId.toString()] });
      qc.invalidateQueries({ queryKey: ["all-orders"] });
    },
  });
}

export function useCreateCheckoutSession() {
  const { actor } = useActorInstance();
  return useMutation({
    mutationFn: async (args: {
      items: Array<{
        productName: string;
        currency: string;
        quantity: bigint;
        priceInCents: bigint;
        productDescription: string;
      }>;
      successUrl: string;
      cancelUrl: string;
    }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.createCheckoutSession(
        args.items,
        args.successUrl,
        args.cancelUrl,
      );
    },
  });
}

export function useGetStripeSessionStatus(sessionId: string | null) {
  const { actor, isFetching } = useActorInstance();
  return useQuery({
    queryKey: ["stripe-session", sessionId],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      return actor.getStripeSessionStatus(sessionId);
    },
    enabled: !!actor && !isFetching && !!sessionId,
    refetchInterval: (q) => {
      const data = q.state.data;
      if (!data) return 2000;
      if (data.__kind__ === "completed" || data.__kind__ === "failed")
        return false;
      return 2000;
    },
  });
}

// Admin mutations
export function useCreateEvent() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      title: string;
      artist: string;
      supportingActs: string[];
      date: bigint;
      doorsTime: string;
      showTime: string;
      genre: string;
      ageRestriction: AgeRestriction;
      priceTiers: PriceTier[];
      imageUrl: string | null;
      isJustAnnounced: boolean;
    }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.createEvent(
        args.title,
        args.artist,
        args.supportingActs,
        args.date,
        args.doorsTime,
        args.showTime,
        args.genre,
        args.ageRestriction,
        args.priceTiers,
        args.imageUrl,
        args.isJustAnnounced,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useUpdateEvent() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      id: EventId;
      title: string;
      artist: string;
      supportingActs: string[];
      date: bigint;
      doorsTime: string;
      showTime: string;
      genre: string;
      ageRestriction: AgeRestriction;
      priceTiers: PriceTier[];
      imageUrl: string | null;
    }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.updateEvent(
        args.id,
        args.title,
        args.artist,
        args.supportingActs,
        args.date,
        args.doorsTime,
        args.showTime,
        args.genre,
        args.ageRestriction,
        args.priceTiers,
        args.imageUrl,
      );
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ["events"] });
      qc.invalidateQueries({ queryKey: ["event", vars.id.toString()] });
    },
  });
}

export function useDeleteEvent() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: EventId) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.deleteEvent(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useToggleJustAnnounced() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id: EventId; value: boolean }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.toggleJustAnnounced(args.id, args.value);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["events"] });
    },
  });
}

export function useUpdateRefundRequestStatus() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      id: RefundId;
      status: RefundStatus;
      adminComment: string | null;
    }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.updateRefundRequestStatus(
        args.id,
        args.status,
        args.adminComment,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-refunds"] });
    },
  });
}

export function useUpdateStripePaymentStatus() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (args: {
      orderId: OrderId;
      paymentIntentId: string;
      status: PaymentStatus;
    }) => {
      if (!actor) throw new Error("Actor unavailable");
      return actor.updateStripePaymentStatus(
        args.orderId,
        args.paymentIntentId,
        args.status,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["all-orders"] });
    },
  });
}
