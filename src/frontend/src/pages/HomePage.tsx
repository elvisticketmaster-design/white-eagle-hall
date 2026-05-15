import { EventCard } from "@/components/EventCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvents } from "@/hooks/useBackend";
import type { Event } from "@/types";
import { Link } from "@tanstack/react-router";
import { Calendar, ChevronDown, MapPin } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

const GENRES = [
  "All",
  "Alternative",
  "Jazz",
  "R&B",
  "Americana",
  "DJ/Dance",
  "Children/Family",
  "Podcast",
  "Emo",
  "Sports",
  "Other",
];

export function HomePage() {
  const { data: events = [], isLoading } = useEvents();
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [showCount, setShowCount] = useState(12);
  const eventsRef = useRef<HTMLDivElement>(null);

  const justAnnounced = useMemo(
    () => events.filter((e: Event) => e.isJustAnnounced && e.isActive),
    [events],
  );

  const sorted = useMemo(() => {
    const active = events.filter((e: Event) => e.isActive);
    const filtered =
      selectedGenre === "All"
        ? active
        : active.filter((e: Event) => e.genre === selectedGenre);
    return [...filtered].sort((a, b) => Number(a.date - b.date));
  }, [events, selectedGenre]);

  const visible = sorted.slice(0, showCount);

  function scrollToEvents() {
    eventsRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  // Active genres from actual events
  const activeGenres = useMemo(() => {
    const g = new Set(
      events.filter((e: Event) => e.isActive).map((e: Event) => e.genre),
    );
    return [
      "All",
      ...GENRES.filter((genre) => genre === "All" || g.has(genre)),
    ];
  }, [events]);

  return (
    <div data-ocid="home.page" className="min-h-screen">
      {/* Hero */}
      <section
        data-ocid="home.hero"
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden"
        style={{
          backgroundImage:
            "url(/assets/generated/hero-concert.dim_1600x900.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-background/80" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background" />

        <div className="relative z-10 flex flex-col items-center text-center px-4">
          <p className="font-body text-xs tracking-[0.35em] uppercase text-primary mb-4 opacity-90">
            337 Newark Ave &bull; Jersey City, NJ
          </p>
          <h1 className="font-display text-7xl md:text-9xl font-black tracking-tight text-foreground leading-none mb-6">
            WHITE EAGLE
            <br />
            <span className="text-primary">HALL</span>
          </h1>
          <p className="font-body text-base md:text-lg text-muted-foreground max-w-md mb-10 leading-relaxed">
            Intimate shows. Premium sound. The heart of downtown Jersey City's
            music scene.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              size="lg"
              className="bg-primary text-primary-foreground font-body font-semibold tracking-widest uppercase text-sm px-8 hover:bg-primary/90 transition-smooth"
              onClick={scrollToEvents}
              data-ocid="home.see_events_button"
            >
              See All Events
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-border text-foreground font-body font-semibold tracking-widest uppercase text-sm px-8 hover:border-primary hover:text-primary transition-smooth"
              asChild
            >
              <Link to="/about" data-ocid="home.about_link">
                About the Venue
              </Link>
            </Button>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToEvents}
          className="absolute bottom-8 z-10 flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-smooth"
          aria-label="Scroll to events"
        >
          <span className="font-body text-xs tracking-widest uppercase">
            Events
          </span>
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </button>
      </section>

      {/* Just Announced */}
      {justAnnounced.length > 0 && (
        <section
          data-ocid="home.just_announced"
          className="bg-card border-y border-border py-14 px-4"
        >
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center gap-4 mb-8">
              <div className="h-px flex-1 bg-border" />
              <div className="flex items-center gap-3">
                <Badge className="bg-primary text-primary-foreground text-xs font-bold tracking-widest uppercase px-3 py-1">
                  Just Announced
                </Badge>
              </div>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {justAnnounced.map((event: Event, i: number) => (
                <div
                  key={event.id.toString()}
                  data-ocid={`home.just_announced_item.${i + 1}`}
                >
                  <EventCard event={event} variant="default" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section
        ref={eventsRef}
        data-ocid="home.events"
        className="bg-background py-16 px-4"
      >
        <div className="mx-auto max-w-6xl">
          {/* Section Header */}
          <div className="mb-10">
            <div className="flex items-center gap-3 mb-2">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="font-body text-xs tracking-[0.3em] uppercase text-muted-foreground">
                Schedule
              </span>
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">
              Upcoming Events
            </h2>
          </div>

          {/* Genre Filters */}
          <div
            data-ocid="home.genre_filter"
            className="flex flex-wrap gap-2 mb-10"
          >
            {activeGenres.map((genre) => (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                data-ocid={`home.genre_filter.${genre.toLowerCase().replace(/[^a-z0-9]/g, "_")}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold font-body uppercase tracking-wider border transition-smooth ${
                  selectedGenre === genre
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-transparent text-muted-foreground border-border hover:border-primary hover:text-primary"
                }`}
              >
                {genre}
              </button>
            ))}
          </div>

          {/* Events Grid */}
          {isLoading ? (
            <div
              data-ocid="home.events.loading_state"
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                Array.from({ length: 6 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                  <div
                    key={`skeleton-${i}`}
                    className="border border-border bg-card flex flex-col"
                  >
                    <Skeleton className="h-48 w-full" />
                    <div className="p-5 flex flex-col gap-3">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                      <div className="mt-auto pt-3 border-t border-border flex justify-between">
                        <Skeleton className="h-5 w-16" />
                        <Skeleton className="h-7 w-24" />
                      </div>
                    </div>
                  </div>
                ))
              }
            </div>
          ) : visible.length === 0 ? (
            <div
              data-ocid="home.events.empty_state"
              className="py-20 flex flex-col items-center gap-4 border border-border bg-card"
            >
              <MapPin className="h-10 w-10 text-muted-foreground/40" />
              <p className="font-display text-xl text-muted-foreground">
                No events scheduled
              </p>
              <p className="font-body text-sm text-muted-foreground/60">
                Check back soon for upcoming shows
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((event: Event, i: number) => (
                  <div
                    key={event.id.toString()}
                    data-ocid={`home.event.item.${i + 1}`}
                  >
                    <EventCard event={event} />
                  </div>
                ))}
              </div>
              {showCount < sorted.length && (
                <div className="mt-10 flex justify-center">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setShowCount((c) => c + 12)}
                    data-ocid="home.load_more_button"
                    className="border-border text-foreground font-body font-semibold tracking-widest uppercase text-sm px-10 hover:border-primary hover:text-primary transition-smooth"
                  >
                    Load More Events
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Venue Strip */}
      <section className="bg-card border-t border-border py-16 px-4">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
            A Storied Jersey City Venue
          </h2>
          <p className="font-body text-muted-foreground leading-relaxed max-w-2xl mx-auto mb-8">
            White Eagle Hall has been a cornerstone of Jersey City's cultural
            landscape since its restoration. General admission shows, premium
            sound system, intimate atmosphere — all just steps from Journal
            Square.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-muted-foreground font-body">
            <span className="flex items-center gap-2">
              <span className="w-1 h-4 bg-primary inline-block" />
              Capacity: 800
            </span>
            <span className="flex items-center gap-2">
              <span className="w-1 h-4 bg-primary inline-block" />
              337 Newark Ave, Jersey City NJ
            </span>
            <span className="flex items-center gap-2">
              <span className="w-1 h-4 bg-primary inline-block" />
              General Admission
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
