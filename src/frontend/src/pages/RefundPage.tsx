import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  useOrderByTicketCode,
  useSubmitRefundRequest,
} from "@/hooks/useBackend";
import type { RefundId } from "@/types";
import { formatEventDate } from "@/types";
import { Link, useSearch } from "@tanstack/react-router";
import { CheckCircle2, Ticket } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface FormFields {
  ticketCode: string;
  email: string;
  reason: string;
}

export function RefundPage() {
  const search = useSearch({ strict: false }) as { ticketCode?: string };

  const [fields, setFields] = useState<FormFields>({
    ticketCode: search.ticketCode ?? "",
    email: "",
    reason: "",
  });
  const [debouncedCode, setDebouncedCode] = useState(fields.ticketCode);
  const [errors, setErrors] = useState<Partial<FormFields>>({});
  const [refundId, setRefundId] = useState<RefundId | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const submitRefund = useSubmitRefundRequest();
  const { data: order, isFetching: orderFetching } = useOrderByTicketCode(
    debouncedCode.trim() || null,
  );

  // Debounce ticket code lookups
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedCode(fields.ticketCode);
    }, 500);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [fields.ticketCode]);

  function validate(): boolean {
    const errs: Partial<FormFields> = {};
    if (!fields.ticketCode.trim()) errs.ticketCode = "Ticket code is required";
    if (!order) errs.ticketCode = "Ticket code not found";
    if (!fields.email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(fields.email))
      errs.email = "Valid email is required";
    if (!fields.reason.trim() || fields.reason.trim().length < 10)
      errs.reason = "Please provide a reason (at least 10 characters)";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate() || !order) return;
    setIsSubmitting(true);
    try {
      const id = await submitRefund.mutateAsync({
        orderId: order.id,
        reason: fields.reason.trim(),
        buyerEmail: fields.email.trim(),
      });
      setRefundId(id as RefundId);
    } catch (err) {
      console.error(err);
      setErrors({ reason: "Submission failed. Please try again." });
    } finally {
      setIsSubmitting(false);
    }
  }

  if (refundId !== null) {
    return (
      <div
        data-ocid="refund.success_state"
        className="min-h-[70vh] flex flex-col items-center justify-center gap-5 px-4"
      >
        <div className="flex flex-col items-center gap-4 max-w-md text-center">
          <div className="w-16 h-16 rounded-full bg-primary/15 flex items-center justify-center">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>
          <h2 className="font-display text-2xl font-bold text-foreground">
            Refund Request Submitted
          </h2>
          <p className="text-muted-foreground text-sm">
            Your request has been received. We'll review it and respond to{" "}
            <span className="text-foreground font-medium">{fields.email}</span>{" "}
            within 3–5 business days.
          </p>
          <div className="bg-muted rounded-lg px-4 py-3 text-sm">
            <p className="text-muted-foreground">Reference ID</p>
            <p className="font-mono font-bold text-foreground mt-0.5">
              {refundId.toString()}
            </p>
          </div>
          <Button asChild className="mt-2">
            <Link to="/">Back to Events</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-ocid="refund.page"
      className="min-h-screen bg-background py-12 px-4"
    >
      <div className="max-w-xl mx-auto">
        <div className="mb-8">
          <Badge
            variant="outline"
            className="text-primary border-primary/40 mb-3"
          >
            Refund Request
          </Badge>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Request a Refund
          </h1>
          <p className="text-muted-foreground mt-2">
            Fill in your ticket code and a reason for the refund. Our team will
            review your request within 3–5 business days.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="bg-card border border-border rounded-xl p-6 space-y-5">
            {/* Ticket code */}
            <div className="space-y-1">
              <Label htmlFor="ticket-code">Ticket Code</Label>
              <div className="relative">
                <Input
                  id="ticket-code"
                  data-ocid="refund.ticket_code_input"
                  value={fields.ticketCode}
                  onChange={(e) =>
                    setFields({
                      ...fields,
                      ticketCode: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="e.g. WEH-XXXXXXXX"
                  className={`font-mono ${
                    errors.ticketCode ? "border-destructive" : ""
                  }`}
                />
                {orderFetching && (
                  <span className="absolute right-3 top-2.5 text-xs text-muted-foreground animate-pulse">
                    Looking up…
                  </span>
                )}
              </div>
              {errors.ticketCode && (
                <p
                  data-ocid="refund.ticket_code.field_error"
                  className="text-destructive text-xs"
                >
                  {errors.ticketCode}
                </p>
              )}
              {/* Live order lookup preview */}
              {order && !errors.ticketCode && (
                <div
                  data-ocid="refund.order_preview"
                  className="mt-2 flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-lg px-3 py-2"
                >
                  <Ticket className="h-4 w-4 text-primary shrink-0" />
                  <p className="text-sm text-foreground">
                    Order found:{" "}
                    <span className="font-semibold">
                      {/* We only have eventId here, show buyer name + date */}
                      {order.buyerName}
                    </span>
                    {" · "}
                    <span className="text-muted-foreground">
                      Order #{order.id.toString()}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1">
              <Label htmlFor="refund-email">Email Address</Label>
              <Input
                id="refund-email"
                type="email"
                data-ocid="refund.email_input"
                value={fields.email}
                onChange={(e) =>
                  setFields({ ...fields, email: e.target.value })
                }
                placeholder="The email used when purchasing"
                className={errors.email ? "border-destructive" : ""}
              />
              {errors.email && (
                <p
                  data-ocid="refund.email.field_error"
                  className="text-destructive text-xs"
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* Reason */}
            <div className="space-y-1">
              <Label htmlFor="refund-reason">Reason for Refund</Label>
              <Textarea
                id="refund-reason"
                data-ocid="refund.reason_textarea"
                value={fields.reason}
                onChange={(e) =>
                  setFields({ ...fields, reason: e.target.value })
                }
                placeholder="Please describe why you're requesting a refund…"
                rows={4}
                className={errors.reason ? "border-destructive" : ""}
              />
              {errors.reason && (
                <p
                  data-ocid="refund.reason.field_error"
                  className="text-destructive text-xs"
                >
                  {errors.reason}
                </p>
              )}
            </div>

            <div className="pt-1">
              <Button
                type="submit"
                data-ocid="refund.submit_button"
                disabled={isSubmitting}
                className="w-full"
              >
                {isSubmitting ? "Submitting…" : "Submit Refund Request"}
              </Button>
            </div>
          </div>
        </form>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Questions?{" "}
          <Link to="/contact" className="text-primary hover:underline">
            Contact us
          </Link>
        </p>
      </div>
    </div>
  );
}
