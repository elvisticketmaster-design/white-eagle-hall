import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Mic, Music, Star, Users } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Music,
    label: "General Admission",
    description:
      "Standing room shows with full access to the floor and balcony",
  },
  {
    icon: Mic,
    label: "Premium Sound",
    description: "State-of-the-art d&b audiotechnik sound system",
  },
  {
    icon: Users,
    label: "Intimate Capacity",
    description: "800-person capacity — close enough to feel the music",
  },
  {
    icon: Star,
    label: "Storied History",
    description:
      "Lovingly restored landmark in downtown Jersey City since 2017",
  },
];

export function AboutPage() {
  return (
    <div data-ocid="about.page" className="min-h-screen bg-background">
      {/* Hero */}
      <div
        className="relative h-64 md:h-80 overflow-hidden bg-muted"
        style={{
          backgroundImage:
            "url(/assets/generated/hero-concert.dim_1600x900.jpg)",
          backgroundSize: "cover",
          backgroundPosition: "center 30%",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-6 md:px-12 pb-8">
          <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-2">
            Jersey City, NJ
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-black text-foreground leading-none">
            About
          </h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-4xl px-4 py-14">
        {/* Venue Intro */}
        <section data-ocid="about.intro" className="mb-16">
          <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
            <div>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6 leading-snug">
                A Landmark Venue at the Heart of Jersey City
              </h2>
              <div className="font-body text-muted-foreground leading-relaxed space-y-4">
                <p>
                  White Eagle Hall is a premier music and entertainment venue
                  located at 337 Newark Avenue in the heart of downtown Jersey
                  City, New Jersey. Housed in a beautifully restored early
                  20th-century ballroom, the venue combines historic character
                  with modern amenities.
                </p>
                <p>
                  Originally built as a Polish social hall in the 1930s, White
                  Eagle Hall was painstakingly renovated and reopened in 2017,
                  preserving its ornate architectural details while installing a
                  state-of-the-art sound and lighting system. Today it is one of
                  the New York metro area's most beloved intimate venues.
                </p>
                <p>
                  From alternative and indie rock to jazz, Americana, and
                  everything in between — White Eagle Hall hosts over 100 shows
                  per year featuring emerging artists and established acts
                  alike. The 800-person capacity keeps every show intimate,
                  ensuring you're always close to the stage.
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div className="border border-border bg-card p-6">
                <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-3">
                  Address
                </p>
                <p className="font-display text-base font-bold text-foreground">
                  White Eagle Hall
                </p>
                <p className="font-body text-sm text-muted-foreground mt-1">
                  337 Newark Ave
                  <br />
                  Jersey City, NJ 07302
                </p>
              </div>
              <div className="border border-border bg-card p-6">
                <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-3">
                  Capacity
                </p>
                <p className="font-display text-3xl font-black text-primary">
                  800
                </p>
                <p className="font-body text-xs text-muted-foreground mt-1">
                  General admission
                </p>
              </div>
              <div className="border border-border bg-card p-6">
                <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-3">
                  Transit
                </p>
                <p className="font-body text-sm text-muted-foreground">
                  2 min walk from Journal Square PATH station
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section
          data-ocid="about.highlights"
          className="mb-16 border-t border-border pt-14"
        >
          <h2 className="font-display text-2xl font-bold text-foreground mb-8">
            The Experience
          </h2>
          <div className="grid gap-6 sm:grid-cols-2">
            {HIGHLIGHTS.map(({ icon: Icon, label, description }) => (
              <div
                key={label}
                className="flex gap-4 border border-border bg-card p-5"
              >
                <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-primary/15 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-foreground mb-1">
                    {label}
                  </p>
                  <p className="font-body text-sm text-muted-foreground">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-card border border-border p-8 text-center">
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">
            Come See a Show
          </h2>
          <p className="font-body text-muted-foreground mb-6">
            Browse our upcoming events and get your tickets before they sell
            out.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="bg-primary text-primary-foreground font-body font-semibold uppercase tracking-widest text-sm hover:bg-primary/90 transition-smooth"
            >
              <Link to="/" data-ocid="about.see_events_link">
                See All Events
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-border text-foreground font-body font-semibold uppercase tracking-widest text-sm hover:border-primary hover:text-primary transition-smooth"
            >
              <Link to="/contact" data-ocid="about.contact_link">
                Contact Us
              </Link>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
