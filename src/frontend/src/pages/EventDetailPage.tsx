import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvent } from "@/hooks/useBackend";
import {
  type Event,
  type PriceTier,
  formatAgeRestriction,
  formatEventDateLong,
  formatPrice,
} from "@/types";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Clock, Ticket, Users } from "lucide-react";
import { useState } from "react";

export function EventDetailPage() {
  const { id } = useParams({ from: "/layout/events/$id" });
  const eventId = BigInt(id);
  const { data: event, isLoading } = useEvent(eventId);
  const navigate = useNavigate();

  const [selectedTierId, setSelectedTierId] = useState<bigint | null>(null);
  const [quantity, setQuantity] = useState(1);

  function handleGetTickets() {
    if (!event || selectedTierId === null) return;
    navigate({
      to: "/checkout",
      search: {
        eventId: event.id.toString(),
        tierId: selectedTierId.toString(),
        quantity: String(quantity),
      },
    });
  }

  if (isLoading) {
    return (
      <div
        data-ocid="event_detail.loading_state"
        className="min-h-screen bg-background px-4 py-12"
      >
        <div className="mx-auto max-w-4xl">
          <Skeleton className="h-4 w-32 mb-8" />
          <Skeleton className="h-64 w-full mb-8" />
          <Skeleton className="h-8 w-2/3 mb-4" />
          <Skeleton className="h-4 w-1/2 mb-8" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div
        data-ocid="event_detail.error_state"
        className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 px-4"
      >
        <Ticket className="h-12 w-12 text-muted-foreground/40" />
        <h2 className="font-display text-2xl text-foreground">
          Event not found
        </h2>
        <p className="font-body text-muted-foreground">
          This event may have been removed or the link is incorrect.
        </p>
        <Button asChild variant="outline">
          <Link to="/">Back to Events</Link>
        </Button>
      </div>
    );
  }

  const selectedTier = event.priceTiers.find(
    (_t: PriceTier, i: number) => BigInt(i) === selectedTierId,
  );
  const tierAvailable = selectedTier
    ? Number(selectedTier.quantity) - Number(selectedTier.sold) > 0
    : false;
  const maxQty = selectedTier
    ? Math.min(10, Number(selectedTier.quantity) - Number(selectedTier.sold))
    : 10;
  const allSoldOut = event.priceTiers.every(
    (t: PriceTier) => Number(t.quantity) - Number(t.sold) <= 0,
  );

  return (
    <div data-ocid="event_detail.page" className="min-h-screen bg-background">
      {/* Event Hero */}
      <div
        data-ocid="event_detail.header"
        className="relative h-72 md:h-96 overflow-hidden bg-muted"
      >
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.artist}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              backgroundImage:
                "url(/assets/generated/hero-concert.dim_1600x900.jpg)",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-body uppercase tracking-widest text-muted-foreground hover:text-primary transition-smooth mb-4"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Events
          </Link>
          {event.isJustAnnounced && (
            <Badge className="bg-primary text-primary-foreground text-xs font-bold tracking-widest uppercase mb-2">
              Just Announced
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          {/* Left: Event Info */}
          <div>
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge
                  variant="outline"
                  className="text-xs border-border text-muted-foreground"
                >
                  {event.genre}
                </Badge>
                <Badge
                  variant="outline"
                  className="text-xs border-border text-muted-foreground"
                >
                  {formatAgeRestriction(event.ageRestriction)}
                </Badge>
              </div>
              <h1 className="font-display text-4xl md:text-5xl font-black text-foreground leading-tight mb-2">
                {event.artist}
              </h1>
              {event.title !== event.artist && (
                <p className="font-body text-muted-foreground text-lg">
                  {event.title}
                </p>
              )}
              {event.supportingActs.length > 0 && (
                <p className="font-body text-sm text-muted-foreground mt-2">
                  with {event.supportingActs.join(" & ")}
                </p>
              )}
            </div>

            {/* Date/Time info */}
            <div className="flex flex-col gap-3 border-l-2 border-primary pl-5 mb-8">
              <div className="flex items-center gap-3 text-sm font-body">
                <span className="text-primary font-semibold">
                  {formatEventDateLong(event.date)}
                </span>
              </div>
              <div className="flex items-center gap-6 text-sm text-muted-foreground font-body">
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Doors: {event.doorsTime}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  Show: {event.showTime}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground font-body">
                <Users className="h-4 w-4 text-primary" />
                {formatAgeRestriction(event.ageRestriction)} event
              </div>
            </div>

            {/* Venue */}
            <div className="border border-border bg-card p-5">
              <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-1">
                Venue
              </p>
              <p className="font-display text-lg font-bold text-foreground">
                White Eagle Hall
              </p>
              <p className="font-body text-sm text-muted-foreground">
                337 Newark Ave, Jersey City, NJ 07302
              </p>
            </div>
          </div>

          {/* Right: Tickets */}
          <div
            data-ocid="event_detail.ticket_section"
            className="lg:sticky lg:top-6 h-fit"
          >
            <div className="border border-border bg-card p-6">
              <div className="flex items-center gap-2 mb-5">
                <Ticket className="h-4 w-4 text-primary" />
                <h2 className="font-display text-lg font-bold text-foreground">
                  Tickets
                </h2>
              </div>

              {allSoldOut ? (
                <div className="text-center py-6">
                  <p className="font-display text-xl text-muted-foreground mb-2">
                    Sold Out
                  </p>
                  <p className="font-body text-sm text-muted-foreground/60">
                    All ticket tiers are sold out for this event.
                  </p>
                </div>
              ) : (
                <>
                  {/* Price tiers */}
                  <div
                    data-ocid="event_detail.price_tiers"
                    className="flex flex-col gap-3 mb-5"
                  >
                    {
                      // biome-ignore lint/suspicious/noArrayIndexKey: tiers have no stable id
                      event.priceTiers.map((tier: PriceTier, i: number) => {
                        const available =
                          Number(tier.quantity) - Number(tier.sold);
                        const isSoldOut = available <= 0;
                        const isSelected = selectedTierId === BigInt(i);
                        return (
                          // biome-ignore lint/suspicious/noArrayIndexKey: tiers have no stable id
                          <button
                            key={`tier-${i}`}
                            type="button"
                            disabled={isSoldOut}
                            onClick={() => {
                              setSelectedTierId(BigInt(i));
                              setQuantity(1);
                            }}
                            data-ocid={`event_detail.tier.${i + 1}`}
                            className={`flex items-center justify-between border p-4 text-left transition-smooth ${
                              isSoldOut
                                ? "border-border opacity-40 cursor-not-allowed"
                                : isSelected
                                  ? "border-primary bg-primary/10"
                                  : "border-border hover:border-primary/60 cursor-pointer"
                            }`}
                          >
                            <div>
                              <p className="font-body text-sm font-semibold text-foreground">
                                {tier.name}
                              </p>
                              <p className="font-body text-xs text-muted-foreground mt-0.5">
                                {isSoldOut
                                  ? "Sold out"
                                  : `${available} remaining`}
                              </p>
                            </div>
                            <span className="font-display text-lg font-bold text-foreground">
                              {formatPrice(tier.price)}
                            </span>
                          </button>
                        );
                      })
                    }
                  </div>

                  {/* Quantity */}
                  {selectedTierId !== null && tierAvailable && (
                    <div className="mb-5">
                      <span className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2 block">
                        Quantity
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="h-9 w-9 border border-border text-foreground font-bold hover:border-primary hover:text-primary transition-smooth flex items-center justify-center"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="font-display text-lg font-bold text-foreground w-8 text-center">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((q) => Math.min(maxQty, q + 1))
                          }
                          className="h-9 w-9 border border-border text-foreground font-bold hover:border-primary hover:text-primary transition-smooth flex items-center justify-center"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedTier && (
                    <div className="border-t border-border pt-4 mb-5 flex justify-between">
                      <span className="font-body text-sm text-muted-foreground">
                        Total
                      </span>
                      <span className="font-display text-xl font-bold text-foreground">
                        {formatPrice(selectedTier.price * BigInt(quantity))}
                      </span>
                    </div>
                  )}

                  <Button
                    className="w-full bg-primary text-primary-foreground font-body font-semibold uppercase tracking-widest text-sm hover:bg-primary/90 transition-smooth"
                    size="lg"
                    disabled={selectedTierId === null || !tierAvailable}
                    onClick={handleGetTickets}
                    data-ocid="event_detail.get_tickets_button"
                  >
                    {selectedTierId === null ? "Select a Tier" : "Get Tickets"}
                  </Button>
                </>
              )}
            </div>

            <p className="font-body text-xs text-muted-foreground/60 text-center mt-3">
              All sales final. See{" "}
              <Link to="/faq" className="underline hover:text-primary">
                FAQ
              </Link>{" "}
              for refund policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
