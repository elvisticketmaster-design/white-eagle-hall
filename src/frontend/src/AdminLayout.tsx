import { Button } from "@/components/ui/button";
import { useAuth, useIsAdmin } from "@/hooks/useAuth";
import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  CalendarDays,
  LayoutDashboard,
  Loader2,
  LogOut,
  Music2,
  RotateCcw,
  ShieldAlert,
  ShoppingCart,
} from "lucide-react";

const ADMIN_NAV = [
  {
    label: "Dashboard",
    to: "/admin/",
    icon: LayoutDashboard,
    ocid: "admin.nav.dashboard_link",
  },
  {
    label: "Events",
    to: "/admin/events",
    icon: CalendarDays,
    ocid: "admin.nav.events_link",
  },
  {
    label: "Orders",
    to: "/admin/orders",
    icon: ShoppingCart,
    ocid: "admin.nav.orders_link",
  },
  {
    label: "Refunds",
    to: "/admin/refunds",
    icon: RotateCcw,
    ocid: "admin.nav.refunds_link",
  },
];

function AdminNavLink({
  to,
  label,
  icon: Icon,
  ocid,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  ocid: string;
}) {
  const { location } = useRouterState();
  const isActive =
    to === "/admin/"
      ? location.pathname === "/admin" || location.pathname === "/admin/"
      : location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      data-ocid={ocid}
      className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-semibold uppercase tracking-wider transition-all duration-200 ${
        isActive
          ? "bg-primary/10 text-primary border-l-2 border-primary pl-[10px]"
          : "text-muted-foreground hover:bg-muted hover:text-foreground border-l-2 border-transparent pl-[10px]"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}

export function AdminLayout() {
  const { isAuthenticated, isInitializing, isLoggingIn, login, logout } =
    useAuth();
  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();

  // Loading state
  if (isInitializing || adminLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading…</p>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm rounded-sm border border-border bg-card p-8 text-center shadow-elevated">
          <Music2 className="mx-auto mb-4 h-10 w-10 text-primary" />
          <h1 className="font-display text-2xl font-black uppercase tracking-widest text-foreground">
            Admin Access
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with Internet Identity to access the White Eagle Hall admin
            panel.
          </p>
          <Button
            className="mt-6 w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold uppercase tracking-wider"
            onClick={login}
            disabled={isLoggingIn}
            data-ocid="admin.login_button"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in…
              </>
            ) : (
              "Sign In with Internet Identity"
            )}
          </Button>
        </div>
      </div>
    );
  }

  // Logged in but not admin
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm rounded-sm border border-border bg-card p-8 text-center shadow-elevated">
          <ShieldAlert className="mx-auto mb-4 h-10 w-10 text-destructive" />
          <h1 className="font-display text-2xl font-black uppercase tracking-widest text-foreground">
            Access Denied
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account does not have admin privileges.
          </p>
          <Button
            variant="outline"
            className="mt-6 w-full border-border font-semibold uppercase tracking-wider"
            onClick={logout}
            data-ocid="admin.logout_button"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    );
  }

  // Admin panel
  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="border-b border-border px-4 py-5">
          <Link to="/" className="block">
            <span className="font-display text-sm font-black uppercase tracking-[0.15em] text-foreground hover:text-primary transition-colors">
              White Eagle Hall
            </span>
          </Link>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Admin Panel
          </p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-3">
          {ADMIN_NAV.map((item) => (
            <AdminNavLink key={item.to} {...item} />
          ))}
        </nav>

        <div className="border-t border-border p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground uppercase tracking-wider text-xs"
            onClick={logout}
            data-ocid="admin.sidebar.logout_button"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-auto">
        {/* Mobile top bar */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3 md:hidden">
          <span className="font-display text-sm font-black uppercase tracking-widest text-foreground">
            WEH Admin
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>

        {/* Mobile nav */}
        <div className="flex gap-1 overflow-x-auto border-b border-border bg-card px-3 py-2 md:hidden">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              data-ocid={item.ocid}
              className="flex shrink-0 items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          ))}
        </div>

        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
