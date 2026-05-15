import { PaymentMethod as PM } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useCreateCheckoutSession,
  useCreateOrder,
  useEvent,
  useGetStripeSessionStatus,
  useIsStripeConfigured,
} from "@/hooks/useBackend";
import type { EventId, PaymentMethod } from "@/types";
import { formatEventDateLong, formatPrice } from "@/types";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Bitcoin, CreditCard, Wallet } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";

const ETH_WALLET = "0x742d35Cc6634C0532925a3b8D4C9B7b0A3aC3e72";
const BTC_WALLET = "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh";

type Step = "info" | "payment" | "crypto-pending";
type CryptoChoice = "eth" | "btc";

interface BuyerInfo {
  name: string;
  email: string;
  phone: string;
}

export function CheckoutPage() {
  const search = useSearch({ strict: false }) as {
    eventId?: string;
    tierId?: string;
    quantity?: string;
    session_id?: string;
  };

  const navigate = useNavigate();
  const eventId = search.eventId ? (BigInt(search.eventId) as EventId) : null;
  const tierId = search.tierId ? BigInt(search.tierId) : null;
  const quantity = search.quantity ? Number(search.quantity) : 1;
  const sessionId = search.session_id ?? null;

  const { data: event, isLoading: eventLoading } = useEvent(eventId);
  const { data: isStripeConfigured } = useIsStripeConfigured();
  const createOrder = useCreateOrder();
  const createCheckoutSession = useCreateCheckoutSession();
  const stripeStatus = useGetStripeSessionStatus(sessionId);

  const [step, setStep] = useState<Step>("info");
  const [buyer, setBuyer] = useState<BuyerInfo>({
    name: "",
    email: "",
    phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(
    null,
  );
  const [cryptoChoice, setCryptoChoice] = useState<CryptoChoice>("eth");
  const [cryptoOrderId, setCryptoOrderId] = useState<bigint | null>(null);
  const [errors, setErrors] = useState<Partial<BuyerInfo>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle Stripe return
  useEffect(() => {
    if (!sessionId || !stripeStatus.data) return;
    const status = stripeStatus.data;
    if (status.__kind__ === "completed") {
      const response = JSON.parse(status.completed.response) as {
        orderId?: string;
      };
      if (response.orderId) {
        navigate({
          to: "/confirmation",
          search: { orderId: response.orderId },
        });
      }
    }
  }, [sessionId, stripeStatus.data, navigate]);

  const tier = event?.priceTiers.find((_, i) => BigInt(i) === tierId);
  const totalCents = tier ? Number(tier.price) * quantity : 0;

  function validate(): boolean {
    const errs: Partial<BuyerInfo> = {};
    if (!buyer.name.trim()) errs.name = "Name is required";
    if (!buyer.email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(buyer.email))
      errs.email = "Valid email is required";
    if (!buyer.phone.trim()) errs.phone = "Phone is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleInfoNext() {
    if (validate()) setStep("payment");
  }

  async function handleStripeCheckout() {
    if (!event || tierId === null || eventId === null) return;
    setIsSubmitting(true);
    try {
      const orderId = await createOrder.mutateAsync({
        eventId,
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        buyerPhone: buyer.phone,
        quantity: BigInt(quantity),
        tierId,
        paymentMethod: PM.stripe,
      });
      const origin = window.location.origin;
      const successUrl = `${origin}/checkout?session_id={CHECKOUT_SESSION_ID}&orderId=${orderId}`;
      const cancelUrl = `${origin}/checkout?eventId=${eventId}&tierId=${tierId}&quantity=${quantity}`;
      const url = await createCheckoutSession.mutateAsync({
        items: [
          {
            productName: `${event.title} — ${tier?.name ?? "General"}`,
            currency: "usd",
            quantity: BigInt(quantity),
            priceInCents: tier?.price ?? BigInt(0),
            productDescription: `${formatEventDateLong(event.date)} at White Eagle Hall, Jersey City`,
          },
        ],
        successUrl,
        cancelUrl,
      });
      window.location.href = url;
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCryptoPay() {
    if (!eventId || tierId === null) return;
    setIsSubmitting(true);
    try {
      const method = cryptoChoice === "eth" ? PM.ethCrypto : PM.btcCrypto;
      const orderId = await createOrder.mutateAsync({
        eventId,
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        buyerPhone: buyer.phone,
        quantity: BigInt(quantity),
        tierId,
        paymentMethod: method,
      });
      setCryptoOrderId(orderId);
      setStep("crypto-pending");
    } catch (e) {
      console.error(e);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (eventLoading || !event) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div
          data-ocid="checkout.loading_state"
          className="text-muted-foreground animate-pulse"
        >
          Loading event details…
        </div>
      </div>
    );
  }

  const walletAddress = cryptoChoice === "eth" ? ETH_WALLET : BTC_WALLET;
  const cryptoLabel = cryptoChoice === "eth" ? "ETH" : "BTC";

  return (
    <div
      data-ocid="checkout.page"
      className="min-h-screen bg-background py-12 px-4"
    >
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Badge
            variant="outline"
            className="text-primary border-primary/40 mb-3"
          >
            Checkout
          </Badge>
          <h1 className="font-display text-3xl font-bold text-foreground">
            {event.title}
          </h1>
          <p className="text-muted-foreground mt-1">
            {formatEventDateLong(event.date)} · {tier?.name ?? "General"} ·{" "}
            {quantity} ticket{quantity !== 1 ? "s" : ""}
          </p>
          <p className="text-primary font-semibold text-lg mt-1">
            Total: {formatPrice(BigInt(totalCents))}
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          {(["info", "payment"] as const).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-semibold ${
                  step === s
                    ? "bg-primary text-primary-foreground"
                    : step === "payment" && s === "info"
                      ? "bg-primary/30 text-foreground"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}
              </div>
              <span
                className={`text-sm ${
                  step === s
                    ? "text-foreground font-medium"
                    : "text-muted-foreground"
                }`}
              >
                {s === "info" ? "Your Info" : "Payment"}
              </span>
              {i === 0 && <div className="w-8 h-px bg-border" />}
            </div>
          ))}
        </div>

        {/* Step 1 — Buyer Info */}
        {step === "info" && (
          <div className="bg-card border border-border rounded-xl p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-foreground">
              Your Details
            </h2>
            <div className="space-y-1">
              <Label htmlFor="buyer-name">Full Name</Label>
              <Input
                id="buyer-name"
                data-ocid="checkout.name_input"
                value={buyer.name}
                onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
                onBlur={() => validate()}
                placeholder="Jane Smith"
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p
                  data-ocid="checkout.name.field_error"
                  className="text-destructive text-xs"
                >
                  {errors.name}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="buyer-email">Email Address</Label>
              <Input
                id="buyer-email"
                type="email"
                data-ocid="checkout.email_input"
                value={buyer.email}
                onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
                onBlur={() => validate()}
                placeholder="jane@example.com"
                className={errors.email ? "border-destructive" : ""}
              />
              {errors.email && (
                <p
                  data-ocid="checkout.email.field_error"
                  className="text-destructive text-xs"
                >
                  {errors.email}
                </p>
              )}
            </div>
            <div className="space-y-1">
              <Label htmlFor="buyer-phone">Phone Number</Label>
              <Input
                id="buyer-phone"
                type="tel"
                data-ocid="checkout.phone_input"
                value={buyer.phone}
                onChange={(e) => setBuyer({ ...buyer, phone: e.target.value })}
                onBlur={() => validate()}
                placeholder="+1 (201) 555-0100"
                className={errors.phone ? "border-destructive" : ""}
              />
              {errors.phone && (
                <p
                  data-ocid="checkout.phone.field_error"
                  className="text-destructive text-xs"
                >
                  {errors.phone}
                </p>
              )}
            </div>
            <Button
              data-ocid="checkout.next_button"
              className="w-full"
              onClick={handleInfoNext}
            >
              Continue to Payment
            </Button>
          </div>
        )}

        {/* Step 2 — Payment Method */}
        {step === "payment" && (
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-xl p-6">
              <h2 className="font-display text-xl font-semibold text-foreground mb-5">
                Payment Method
              </h2>
              <div className="space-y-3">
                {isStripeConfigured && (
                  <button
                    type="button"
                    data-ocid="checkout.stripe_select"
                    onClick={() => setPaymentMethod(PM.stripe)}
                    className={`w-full flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                      paymentMethod === PM.stripe
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/40"
                    }`}
                  >
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div className="text-left">
                      <p className="font-medium text-foreground">
                        Credit / Debit Card
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Secure checkout via Stripe
                      </p>
                    </div>
                  </button>
                )}
                <button
                  type="button"
                  data-ocid="checkout.crypto_select"
                  onClick={() => setPaymentMethod(PM.ethCrypto)}
                  className={`w-full flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                    paymentMethod === PM.ethCrypto ||
                    paymentMethod === PM.btcCrypto
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <Wallet className="h-5 w-5 text-primary" />
                  <div className="text-left">
                    <p className="font-medium text-foreground">
                      Crypto (ETH / BTC)
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Send to a wallet address
                    </p>
                  </div>
                </button>
              </div>

              {/* Crypto sub-choice */}
              {(paymentMethod === PM.ethCrypto ||
                paymentMethod === PM.btcCrypto) && (
                <div className="mt-5 space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Select cryptocurrency:
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      data-ocid="checkout.eth_select"
                      onClick={() => {
                        setCryptoChoice("eth");
                        setPaymentMethod(PM.ethCrypto);
                      }}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border text-sm font-medium transition-colors ${
                        cryptoChoice === "eth"
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      <Wallet className="h-4 w-4" /> ETH
                    </button>
                    <button
                      type="button"
                      data-ocid="checkout.btc_select"
                      onClick={() => {
                        setCryptoChoice("btc");
                        setPaymentMethod(PM.btcCrypto);
                      }}
                      className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border text-sm font-medium transition-colors ${
                        cryptoChoice === "btc"
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      <Bitcoin className="h-4 w-4" /> BTC
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                data-ocid="checkout.back_button"
                onClick={() => setStep("info")}
                className="flex-1"
              >
                Back
              </Button>
              {paymentMethod === PM.stripe && (
                <Button
                  type="button"
                  data-ocid="checkout.pay_stripe_button"
                  disabled={isSubmitting}
                  onClick={handleStripeCheckout}
                  className="flex-1"
                >
                  {isSubmitting
                    ? "Redirecting…"
                    : `Pay ${formatPrice(BigInt(totalCents))}`}
                </Button>
              )}
              {(paymentMethod === PM.ethCrypto ||
                paymentMethod === PM.btcCrypto) && (
                <Button
                  type="button"
                  data-ocid="checkout.pay_crypto_button"
                  disabled={isSubmitting}
                  onClick={handleCryptoPay}
                  className="flex-1"
                >
                  {isSubmitting ? "Creating order…" : "Continue with Crypto"}
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Crypto pending screen */}
        {step === "crypto-pending" && cryptoOrderId !== null && (
          <div className="bg-card border border-border rounded-xl p-6 space-y-6">
            <div>
              <Badge className="bg-primary/20 text-primary border-primary/30 mb-3">
                {cryptoLabel} Payment
              </Badge>
              <h2 className="font-display text-xl font-semibold text-foreground">
                Send your payment
              </h2>
              <p className="text-muted-foreground text-sm mt-1">
                Send the equivalent of{" "}
                <span className="text-foreground font-semibold">
                  {formatPrice(BigInt(totalCents))}
                </span>{" "}
                USD in {cryptoLabel} to the address below.
              </p>
            </div>
            <div className="flex justify-center py-2">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="bg-white p-2 rounded-lg">
                  <QRCodeSVG value={walletAddress} size={152} />
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                {cryptoLabel} Wallet Address
              </p>
              <div className="bg-muted rounded-lg p-3">
                <p
                  data-ocid="checkout.wallet_address"
                  className="font-mono text-xs text-foreground break-all select-all"
                >
                  {walletAddress}
                </p>
              </div>
            </div>
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
              <p className="text-sm text-foreground">
                ⚡ After sending, click below to receive your ticket. Our team
                will manually confirm your payment — allow up to 24 hours.
              </p>
            </div>
            <Button
              data-ocid="checkout.confirm_crypto_button"
              className="w-full"
              onClick={() =>
                navigate({
                  to: "/confirmation",
                  search: { orderId: cryptoOrderId.toString() },
                })
              }
            >
              I've Sent the Payment — View My Ticket
            </Button>
          </div>
        )}

        {/* Stripe session pending */}
        {sessionId && !stripeStatus.data && (
          <div
            data-ocid="checkout.stripe_loading_state"
            className="text-center py-16 text-muted-foreground animate-pulse"
          >
            Confirming your payment…
          </div>
        )}
      </div>
    </div>
  );
}
