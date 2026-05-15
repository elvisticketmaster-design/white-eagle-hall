import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  useDeleteEvent,
  useEvents,
  useToggleJustAnnounced,
} from "@/hooks/useBackend";
import { type Event, formatAgeRestriction, formatEventDate } from "@/types";
import { Link } from "@tanstack/react-router";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

function EventRow({
  event,
  index,
}: {
  event: Event;
  index: number;
}) {
  const deleteEvent = useDeleteEvent();
  const toggleAnnounced = useToggleJustAnnounced();

  const handleDelete = () => {
    deleteEvent.mutate(event.id, {
      onSuccess: () => toast.success(`"${event.title}" deleted.`),
      onError: () => toast.error("Failed to delete event."),
    });
  };

  const handleToggleAnnounced = (val: boolean) => {
    toggleAnnounced.mutate(
      { id: event.id, value: val },
      {
        onSuccess: () =>
          toast.success(
            val
              ? `"${event.title}" marked as Just Announced.`
              : `"${event.title}" removed from Just Announced.`,
          ),
        onError: () => toast.error("Failed to update."),
      },
    );
  };

  return (
    <tr
      data-ocid={`admin.events_list.item.${index}`}
      className="border-b border-border last:border-0 hover:bg-muted/20 transition-colors"
    >
      <td className="px-4 py-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-semibold text-foreground line-clamp-1">
            {event.title}
          </span>
          <span className="text-xs text-muted-foreground">{event.artist}</span>
        </div>
      </td>
      <td className="hidden px-4 py-3 text-sm text-muted-foreground sm:table-cell">
        {formatEventDate(event.date)}
      </td>
      <td className="hidden px-4 py-3 md:table-cell">
        <Badge variant="outline" className="border-border text-xs">
          {event.genre}
        </Badge>
      </td>
      <td className="hidden px-4 py-3 md:table-cell">
        <Badge
          variant="outline"
          className={`text-xs ${
            event.isActive
              ? "border-primary/40 text-primary"
              : "border-muted-foreground/30 text-muted-foreground"
          }`}
        >
          {event.isActive ? "Active" : "Inactive"}
        </Badge>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <Switch
            checked={event.isJustAnnounced}
            onCheckedChange={handleToggleAnnounced}
            disabled={toggleAnnounced.isPending}
            data-ocid={`admin.events_list.just_announced_toggle.${index}`}
            aria-label="Toggle Just Announced"
          />
          <span className="hidden text-xs text-muted-foreground lg:inline">
            {event.isJustAnnounced ? "Yes" : "No"}
          </span>
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            data-ocid={`admin.events_list.edit_button.${index}`}
          >
            <Link
              to="/admin/events/$eventId/edit"
              params={{ eventId: event.id.toString() }}
            >
              <Edit2 className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Link>
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                data-ocid={`admin.events_list.delete_button.${index}`}
              >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent
              className="border-border bg-card"
              data-ocid="admin.events_list.delete_dialog"
            >
              <AlertDialogHeader>
                <AlertDialogTitle className="font-display uppercase tracking-widest">
                  Delete Event?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  This will permanently delete &ldquo;{event.title}&rdquo; and
                  all associated data. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  className="border-border"
                  data-ocid="admin.events_list.delete_dialog.cancel_button"
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDelete}
                  disabled={deleteEvent.isPending}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  data-ocid="admin.events_list.delete_dialog.confirm_button"
                >
                  {deleteEvent.isPending ? "Deleting…" : "Delete Event"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </td>
    </tr>
  );
}

export function AdminEventsPage() {
  const { data: events, isLoading } = useEvents();

  return (
    <div data-ocid="admin.events.page" className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-black uppercase tracking-widest text-foreground">
            Events
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage all venue events
          </p>
        </div>
        <Button
          asChild
          className="gap-2 bg-primary font-semibold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
          data-ocid="admin.events_list.add_event_button"
        >
          <Link to="/admin/events/new">
            <Plus className="h-4 w-4" />
            Add Event
          </Link>
        </Button>
      </div>

      <div
        data-ocid="admin.events_list"
        className="overflow-hidden rounded-sm border border-border"
      >
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Event
              </th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground sm:table-cell">
                Date
              </th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground md:table-cell">
                Genre
              </th>
              <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground md:table-cell">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Just Announced
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
              Array.from({ length: 6 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                <tr
                  key={`skeleton-${i}`}
                  className="border-b border-border last:border-0"
                >
                  <td className="px-4 py-3">
                    <Skeleton className="h-4 w-48" />
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <Skeleton className="h-4 w-24" />
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <Skeleton className="h-5 w-14 rounded-full" />
                  </td>
                  <td className="px-4 py-3">
                    <Skeleton className="h-5 w-10 rounded-full" />
                  </td>
                  <td className="px-4 py-3" />
                </tr>
              ))
            ) : events?.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                  data-ocid="admin.events_list.empty_state"
                >
                  No events yet.{" "}
                  <Link
                    to="/admin/events/new"
                    className="text-primary underline-offset-2 hover:underline"
                  >
                    Add your first event.
                  </Link>
                </td>
              </tr>
            ) : (
              (events ?? []).map((event, i) => (
                <EventRow
                  key={event.id.toString()}
                  event={event}
                  index={i + 1}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
