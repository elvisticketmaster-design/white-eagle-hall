import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Facebook, Instagram, MapPin, Menu, Twitter } from "lucide-react";
import { useState } from "react";

const NAV_LINKS = [
  { label: "Events", to: "/" },
  { label: "About", to: "/about" },
  { label: "FAQ", to: "/faq" },
  { label: "Contact", to: "/contact" },
];

function NavLink({
  to,
  label,
  onClick,
}: { to: string; label: string; onClick?: () => void }) {
  const { location } = useRouterState();
  const isActive =
    location.pathname === to ||
    (to !== "/" && location.pathname.startsWith(to));

  return (
    <Link
      to={to}
      onClick={onClick}
      data-ocid={`nav.${label.toLowerCase()}_link`}
      className={`relative text-sm font-semibold uppercase tracking-widest transition-colors duration-200 ${
        isActive
          ? "text-primary"
          : "text-muted-foreground hover:text-foreground"
      } after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:bg-primary after:scale-x-0 after:transition-transform after:duration-200 ${
        isActive ? "after:scale-x-100" : "hover:after:scale-x-100"
      }`}
    >
      {label}
    </Link>
  );
}

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card shadow-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.home_link"
            className="group flex flex-col leading-none"
          >
            <span className="font-display text-xl font-black uppercase tracking-[0.15em] text-foreground transition-colors duration-200 group-hover:text-primary">
              White Eagle Hall
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Jersey City, NJ
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.to} to={link.to} label={link.label} />
            ))}
          </nav>

          {/* Mobile nav */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                data-ocid="nav.mobile_menu_button"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-72 bg-card border-border pt-12"
            >
              <nav className="flex flex-col gap-6 px-2">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    label={link.label}
                    onClick={() => setMobileOpen(false)}
                  />
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="container mx-auto px-4 py-10 md:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            {/* Brand */}
            <div>
              <h3 className="font-display text-lg font-black uppercase tracking-[0.15em] text-foreground">
                White Eagle Hall
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Independent music venue in the heart of Jersey City.
              </p>
            </div>

            {/* Address */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Location
              </h4>
              <a
                href="https://maps.google.com/?q=337+Newark+Ave+Jersey+City+NJ"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  337 Newark Ave
                  <br />
                  Jersey City, NJ 07302
                </span>
              </a>
            </div>

            {/* Social */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                Follow Us
              </h4>
              <div className="flex gap-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="rounded-full p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200"
                >
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="rounded-full p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200"
                >
                  <Facebook className="h-4 w-4" />
                </a>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Twitter"
                  className="rounded-full p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all duration-200"
                >
                  <Twitter className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-border pt-6 flex flex-col items-center gap-2 md:flex-row md:justify-between">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} White Eagle Hall. All rights
              reserved.
            </p>
            <p className="text-xs text-muted-foreground">
              Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
