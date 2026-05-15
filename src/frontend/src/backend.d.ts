import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface RefundRequest {
    id: RefundId;
    status: RefundStatus;
    buyerEmail: string;
    createdAt: Timestamp;
    orderId: OrderId;
    updatedAt: Timestamp;
    adminComment?: string;
    reason: string;
}
export type EventId = bigint;
export interface Event {
    id: EventId;
    title: string;
    supportingActs: Array<string>;
    doorsTime: string;
    date: Timestamp;
    ageRestriction: AgeRestriction;
    isActive: boolean;
    imageUrl?: string;
    genre: string;
    priceTiers: Array<PriceTier>;
    showTime: string;
    artist: string;
    isJustAnnounced: boolean;
}
export interface Order {
    id: OrderId;
    eventId: EventId;
    buyerEmail: string;
    paymentStatus: PaymentStatus;
    paymentMethod: PaymentMethod;
    tierId: bigint;
    createdAt: Timestamp;
    buyerPhone: string;
    ticketCode: string;
    totalAmount: bigint;
    quantity: bigint;
    stripePaymentIntentId?: string;
    buyerName: string;
    cryptoTxHash?: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type RefundId = bigint;
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface SalesDashboard {
    totalOrders: bigint;
    events: Array<EventRevenue>;
    totalRevenue: bigint;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface PriceTier {
    name: string;
    sold: bigint;
    quantity: bigint;
    price: bigint;
}
export type OrderId = bigint;
export interface EventRevenue {
    eventId: EventId;
    totalOrders: bigint;
    eventTitle: string;
    totalRevenue: bigint;
    confirmedRevenue: bigint;
}
export enum AgeRestriction {
    eighteenPlus = "eighteenPlus",
    allAges = "allAges",
    twentyOnePlus = "twentyOnePlus"
}
export enum PaymentMethod {
    stripe = "stripe",
    btcCrypto = "btcCrypto",
    ethCrypto = "ethCrypto"
}
export enum PaymentStatus {
    pending = "pending",
    refunded = "refunded",
    confirmed = "confirmed",
    failed = "failed"
}
export enum RefundStatus {
    pending = "pending",
    denied = "denied",
    approved = "approved"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    confirmCryptoPayment(orderId: OrderId, txHash: string): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    createEvent(title: string, artist: string, supportingActs: Array<string>, date: Timestamp, doorsTime: string, showTime: string, genre: string, ageRestriction: AgeRestriction, priceTiers: Array<PriceTier>, imageUrl: string | null, isJustAnnounced: boolean): Promise<EventId>;
    createOrder(eventId: EventId, buyerName: string, buyerEmail: string, buyerPhone: string, quantity: bigint, tierId: bigint, paymentMethod: PaymentMethod): Promise<OrderId>;
    deleteEvent(id: EventId): Promise<void>;
    getAllOrders(): Promise<Array<Order>>;
    getAllRefundRequests(): Promise<Array<RefundRequest>>;
    getCallerUserRole(): Promise<UserRole>;
    getEvent(id: EventId): Promise<Event | null>;
    getEvents(): Promise<Array<Event>>;
    getOrder(id: OrderId): Promise<Order | null>;
    getOrderByTicketCode(code: string): Promise<Order | null>;
    getOrdersForEvent(eventId: EventId): Promise<Array<Order>>;
    getRefundRequestStatus(id: RefundId): Promise<RefundRequest | null>;
    getSalesDashboard(): Promise<SalesDashboard>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    submitRefundRequest(orderId: OrderId, reason: string, buyerEmail: string): Promise<RefundId>;
    toggleJustAnnounced(id: EventId, value: boolean): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateEvent(id: EventId, title: string, artist: string, supportingActs: Array<string>, date: Timestamp, doorsTime: string, showTime: string, genre: string, ageRestriction: AgeRestriction, priceTiers: Array<PriceTier>, imageUrl: string | null): Promise<void>;
    updateRefundRequestStatus(id: RefundId, status: RefundStatus, adminComment: string | null): Promise<void>;
    updateStripePaymentStatus(orderId: OrderId, paymentIntentId: string, status: PaymentStatus): Promise<void>;
}
