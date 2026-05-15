import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Event } from "@/types";
import {
  formatAgeRestriction,
  formatEventDate,
  formatPriceRange,
} from "@/types";
import { Link } from "@tanstack/react-router";
import { Clock, Users } from "lucide-react";

interface EventCardProps {
  event: Event;
  variant?: "default" | "featured";
}

export function EventCard({ event, variant = "default" }: EventCardProps) {
  const isFeatured = variant === "featured";

  return (
    <Link
      to="/events/$id"
      params={{ id: event.id.toString() }}
      data-ocid={`event.card.${event.id}`}
      className={`group relative flex cursor-pointer border border-border bg-card transition-all duration-300 hover:border-primary/60 hover:shadow-lg no-underline ${
        isFeatured ? "flex-col md:flex-row" : "flex-col"
      }`}
    >
      {/* Gold left accent bar */}
      <div className="absolute left-0 top-0 h-full w-1 bg-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Event image */}
      <div
        className={`relative overflow-hidden bg-muted ${
          isFeatured ? "h-48 md:h-auto md:w-80 md:shrink-0" : "h-48"
        }`}
      >
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.artist}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="font-display text-4xl font-bold text-muted-foreground/30">
              {event.artist.charAt(0)}
            </span>
          </div>
        )}
        {event.isJustAnnounced && (
          <div className="absolute left-3 top-3">
            <Badge className="bg-primary text-primary-foreground text-xs font-semibold tracking-widest uppercase">
              Just Announced
            </Badge>
          </div>
        )}
      </div>

      {/* Event details */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              {formatEventDate(event.date)}
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-foreground leading-tight truncate group-hover:text-primary transition-colors">
              {event.artist}
            </h3>
            {event.title !== event.artist && (
              <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                {event.title}
              </p>
            )}
          </div>
          <Badge
            variant="outline"
            className="shrink-0 text-xs border-border text-muted-foreground"
          >
            {event.genre}
          </Badge>
        </div>

        {event.supportingActs.length > 0 && (
          <p className="text-xs text-muted-foreground">
            w/ {event.supportingActs.join(", ")}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Doors {event.doorsTime} &middot; Show {event.showTime}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="h-3 w-3" />
              {formatAgeRestriction(event.ageRestriction)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <span className="font-display text-lg font-bold text-foreground">
            {formatPriceRange(event.priceTiers)}
          </span>
          <span
            className="inline-flex items-center rounded-md bg-primary px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground transition-colors hover:bg-primary/90"
            data-ocid={`event.tickets_button.${event.id}`}
            aria-label={`Get tickets for ${event.artist}`}
          >
            Get Tickets
          </span>
        </div>
      </div>
    </Link>
  );
}
