import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useSalesDashboard } from "@/hooks/useBackend";
import { formatEventDate } from "@/types";
import { DollarSign, ShoppingCart, Ticket, TrendingUp } from "lucide-react";

function formatRevenue(cents: bigint): string {
  return `$${(Number(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  sub?: string;
}) {
  return (
    <Card className="flex flex-col gap-3 border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="font-display text-3xl font-black text-foreground">
          {value}
        </p>
        {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
      </div>
    </Card>
  );
}

export function AdminDashboardPage() {
  const { data, isLoading } = useSalesDashboard();

  const totalRevenue = data?.totalRevenue ?? BigInt(0);
  const totalOrders = data?.totalOrders ?? BigInt(0);
  const confirmedRevenue =
    data?.events.reduce((sum, e) => sum + e.confirmedRevenue, BigInt(0)) ??
    BigInt(0);
  const totalTickets =
    data?.events.reduce((sum, e) => sum + e.totalOrders, BigInt(0)) ??
    BigInt(0);

  return (
    <div data-ocid="admin.dashboard.page" className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-black uppercase tracking-widest text-foreground">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sales overview across all events
        </p>
      </div>

      {/* Revenue summary cards */}
      {isLoading ? (
        <div
          data-ocid="admin.revenue_summary.loading_state"
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
            Array.from({ length: 4 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
              <Card
                key={`skeleton-stat-${i}`}
                className="border-border bg-card p-5"
              >
                <Skeleton className="mb-3 h-3 w-24" />
                <Skeleton className="h-8 w-32" />
              </Card>
            ))
          }
        </div>
      ) : (
        <div
          data-ocid="admin.revenue_summary"
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          <StatCard
            label="Total Revenue"
            value={formatRevenue(totalRevenue)}
            icon={DollarSign}
            sub="All orders"
          />
          <StatCard
            label="Confirmed Revenue"
            value={formatRevenue(confirmedRevenue)}
            icon={TrendingUp}
            sub="Paid & confirmed"
          />
          <StatCard
            label="Total Tickets"
            value={totalTickets.toString()}
            icon={Ticket}
            sub="Across all events"
          />
          <StatCard
            label="Total Orders"
            value={totalOrders.toString()}
            icon={ShoppingCart}
            sub="All transactions"
          />
        </div>
      )}

      {/* Per-event table */}
      <div data-ocid="admin.events_table">
        <h2 className="mb-4 font-display text-lg font-black uppercase tracking-widest text-foreground">
          Revenue by Event
        </h2>
        <div className="overflow-hidden rounded-sm border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Event
                </th>
                <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground sm:table-cell">
                  Date
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Orders
                </th>
                <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground md:table-cell">
                  Total Revenue
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Confirmed
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                Array.from({ length: 5 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                  <tr
                    key={`skeleton-row-${i}`}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-3">
                      <Skeleton className="h-4 w-48" />
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <Skeleton className="ml-auto h-4 w-20" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="ml-auto h-4 w-10" />
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <Skeleton className="ml-auto h-4 w-20" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="ml-auto h-4 w-20" />
                    </td>
                  </tr>
                ))
              ) : data?.events.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                    data-ocid="admin.events_table.empty_state"
                  >
                    No events found.
                  </td>
                </tr>
              ) : (
                (data?.events ?? []).map((event, i) => (
                  <tr
                    key={event.eventId.toString()}
                    data-ocid={`admin.events_table.row.${i + 1}`}
                    className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <span className="font-semibold text-foreground line-clamp-1">
                        {event.eventTitle}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 text-right text-muted-foreground sm:table-cell">
                      —
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-foreground">
                      {event.totalOrders.toString()}
                    </td>
                    <td className="hidden px-4 py-3 text-right tabular-nums text-foreground md:table-cell">
                      {formatRevenue(event.totalRevenue)}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      <Badge
                        variant="outline"
                        className="border-primary/40 text-primary font-mono text-xs"
                      >
                        {formatRevenue(event.confirmedRevenue)}
                      </Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
