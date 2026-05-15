import { Mail, MapPin, Phone } from "lucide-react";

export function ContactPage() {
  return (
    <div data-ocid="contact.page" className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <p className="font-body text-xs uppercase tracking-[0.3em] text-primary mb-3">
            Get in Touch
          </p>
          <h1 className="font-display text-5xl md:text-6xl font-black text-foreground leading-none mb-4">
            Contact
          </h1>
          <p className="font-body text-muted-foreground max-w-xl">
            Have a question about White Eagle Hall? We're here to help.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-4 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Contact Info */}
          <div data-ocid="contact.info" className="flex flex-col gap-4">
            <div className="border border-border bg-card p-6">
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-primary/15 text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-1">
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
              </div>
            </div>

            <div className="border border-border bg-card p-6">
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-primary/15 text-primary">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Email
                  </p>
                  <a
                    href="mailto:info@whiteeaglehall.com"
                    className="font-body text-sm text-foreground hover:text-primary transition-smooth"
                    data-ocid="contact.email_link"
                  >
                    info@whiteeaglehall.com
                  </a>
                </div>
              </div>
            </div>

            <div className="border border-border bg-card p-6">
              <div className="flex items-start gap-4">
                <div className="shrink-0 w-10 h-10 flex items-center justify-center bg-primary/15 text-primary">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-1">
                    Social Media
                  </p>
                  <p className="font-body text-sm text-muted-foreground">
                    Follow us on{" "}
                    <a
                      href="https://www.instagram.com/whiteeaglehall"
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary hover:text-primary/80 transition-smooth"
                      data-ocid="contact.instagram_link"
                    >
                      @whiteeaglehall
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Ticket Inquiry Notice */}
          <div className="flex flex-col gap-4">
            <div
              className="border border-primary/40 bg-primary/5 p-6"
              data-ocid="contact.ticket_notice"
            >
              <p className="font-body text-xs uppercase tracking-widest text-primary mb-2">
                Ticket Inquiries
              </p>
              <p className="font-display text-base font-bold text-foreground mb-2">
                Questions about your order?
              </p>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">
                For ticket-related questions, order issues, or refund requests,
                please use our online refund request system rather than emailing
                us directly. This ensures the fastest response time for your
                inquiry.
              </p>
              <a
                href="/refund"
                className="mt-4 inline-flex items-center gap-2 font-body text-sm font-semibold text-primary hover:text-primary/80 transition-smooth underline"
                data-ocid="contact.refund_link"
              >
                Submit a refund request →
              </a>
            </div>

            <div className="border border-border bg-card p-6">
              <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2">
                Getting Here
              </p>
              <p className="font-display text-base font-bold text-foreground mb-2">
                Journal Square PATH
              </p>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">
                White Eagle Hall is a 2-minute walk from the Journal Square PATH
                station, making it easily accessible from Manhattan and the
                broader NYC metro area.
              </p>
            </div>

            <div className="border border-border bg-card p-6">
              <p className="font-body text-xs uppercase tracking-widest text-muted-foreground mb-2">
                Hours
              </p>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">
                White Eagle Hall is an event-only venue. We do not have regular
                daytime hours. Doors open 1–2 hours before each show as listed
                on the event page.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
