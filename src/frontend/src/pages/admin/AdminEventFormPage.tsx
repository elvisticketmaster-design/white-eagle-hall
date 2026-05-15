import { AgeRestriction } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateEvent, useEvent, useUpdateEvent } from "@/hooks/useBackend";
import type { PriceTier } from "@/types";
import { useNavigate, useParams } from "@tanstack/react-router";
import { Plus, Trash2, Upload } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";

interface TierDraft {
  name: string;
  price: string; // in dollars
  quantity: string;
}

const EMPTY_TIER: TierDraft = { name: "", price: "", quantity: "" };

function PriceTierRow({
  tier,
  index,
  onChange,
  onRemove,
  canRemove,
}: {
  tier: TierDraft;
  index: number;
  onChange: (t: TierDraft) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  return (
    <div
      data-ocid={`admin.event_form.price_tier.${index}`}
      className="grid grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end"
    >
      <div className="space-y-1">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Tier Name
        </Label>
        <Input
          value={tier.name}
          onChange={(e) => onChange({ ...tier, name: e.target.value })}
          placeholder="General Admission"
          className="border-input bg-background"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Price ($)
        </Label>
        <Input
          type="number"
          min="0"
          step="0.01"
          value={tier.price}
          onChange={(e) => onChange({ ...tier, price: e.target.value })}
          placeholder="25.00"
          className="border-input bg-background"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Quantity
        </Label>
        <Input
          type="number"
          min="1"
          value={tier.quantity}
          onChange={(e) => onChange({ ...tier, quantity: e.target.value })}
          placeholder="200"
          className="border-input bg-background"
        />
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onRemove}
        disabled={!canRemove}
        className="h-10 w-10 p-0 text-muted-foreground hover:text-destructive disabled:opacity-30"
        aria-label="Remove tier"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

function ImageUploadField({
  imageUrl,
  onUpload,
}: {
  imageUrl: string | null;
  onUpload: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const id = useId();

  const handleFile = (file: File) => {
    setUploading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result === "string") {
        onUpload(result);
        toast.success("Image ready.");
      } else {
        toast.error("Image load failed.");
      }
      setUploading(false);
    };
    reader.onerror = () => {
      toast.error("Image load failed.");
      setUploading(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
      >
        Event Image
      </Label>
      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-sm border border-dashed border-border bg-muted/20 px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors text-left"
        onClick={() => inputRef.current?.click()}
        data-ocid="admin.event_form.image_upload"
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Event preview"
            className="h-14 w-20 rounded-sm object-cover"
          />
        ) : (
          <Upload className="h-6 w-6 text-muted-foreground" />
        )}
        <div className="flex-1 min-w-0">
          {uploading ? (
            <p className="text-sm text-muted-foreground">Loading image…</p>
          ) : (
            <p className="text-sm text-muted-foreground">
              {imageUrl ? "Click to replace image" : "Click to upload image"}
            </p>
          )}
        </div>
        {imageUrl && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onUpload(null);
            }}
            className="shrink-0 text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </button>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
    </div>
  );
}

interface AdminEventFormPageProps {
  mode?: "new" | "edit";
}

export function AdminEventFormPage({
  mode: propMode,
}: AdminEventFormPageProps) {
  const params = useParams({ strict: false }) as { eventId?: string };
  const eventId = params.eventId ? BigInt(params.eventId) : null;
  const mode = propMode ?? (eventId ? "edit" : "new");
  const navigate = useNavigate();

  const { data: existingEvent, isLoading: loadingEvent } = useEvent(
    mode === "edit" ? eventId : null,
  );

  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();

  // Form state
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [supportingActs, setSupportingActs] = useState("");
  const [date, setDate] = useState("");
  const [doorsTime, setDoorsTime] = useState("");
  const [showTime, setShowTime] = useState("");
  const [genre, setGenre] = useState("");
  const [ageRestriction, setAgeRestriction] = useState<AgeRestriction>(
    AgeRestriction.eighteenPlus,
  );
  const [isJustAnnounced, setIsJustAnnounced] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [tiers, setTiers] = useState<TierDraft[]>([{ ...EMPTY_TIER }]);

  // Populate form for edit mode
  useEffect(() => {
    if (existingEvent) {
      setTitle(existingEvent.title);
      setArtist(existingEvent.artist);
      setSupportingActs(existingEvent.supportingActs.join(", "));
      const ms = Number(existingEvent.date / BigInt(1_000_000));
      setDate(new Date(ms).toISOString().split("T")[0]);
      setDoorsTime(existingEvent.doorsTime);
      setShowTime(existingEvent.showTime);
      setGenre(existingEvent.genre);
      setAgeRestriction(existingEvent.ageRestriction);
      setIsJustAnnounced(existingEvent.isJustAnnounced);
      setIsActive(existingEvent.isActive);
      setImageUrl(existingEvent.imageUrl ?? null);
      setTiers(
        existingEvent.priceTiers.map((t) => ({
          name: t.name,
          price: (Number(t.price) / 100).toFixed(2),
          quantity: t.quantity.toString(),
        })),
      );
    }
  }, [existingEvent]);

  const updateTier = (i: number, t: TierDraft) =>
    setTiers((prev) => prev.map((x, idx) => (idx === i ? t : x)));
  const removeTier = (i: number) =>
    setTiers((prev) => prev.filter((_, idx) => idx !== i));
  const addTier = () => setTiers((prev) => [...prev, { ...EMPTY_TIER }]);

  const buildPriceTiers = (): PriceTier[] =>
    tiers.map((t) => ({
      name: t.name,
      price: BigInt(Math.round(Number.parseFloat(t.price || "0") * 100)),
      quantity: BigInt(Number.parseInt(t.quantity || "0", 10)),
      sold: BigInt(0),
    }));

  const toTimestamp = (d: string): bigint => {
    const ms = new Date(d).getTime();
    return BigInt(ms) * BigInt(1_000_000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artist.trim() || !date || !showTime) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (tiers.some((t) => !t.name.trim() || !t.price || !t.quantity)) {
      toast.error("Please complete all price tiers.");
      return;
    }

    const acts = supportingActs
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const priceTiers = buildPriceTiers();
    const ts = toTimestamp(date);

    if (mode === "new") {
      createEvent.mutate(
        {
          title: title.trim(),
          artist: artist.trim(),
          supportingActs: acts,
          date: ts,
          doorsTime,
          showTime,
          genre: genre.trim(),
          ageRestriction,
          priceTiers,
          imageUrl,
          isJustAnnounced,
        },
        {
          onSuccess: () => {
            toast.success("Event created!");
            navigate({ to: "/admin/events" });
          },
          onError: () => toast.error("Failed to create event."),
        },
      );
    } else if (eventId) {
      updateEvent.mutate(
        {
          id: eventId,
          title: title.trim(),
          artist: artist.trim(),
          supportingActs: acts,
          date: ts,
          doorsTime,
          showTime,
          genre: genre.trim(),
          ageRestriction,
          priceTiers,
          imageUrl,
        },
        {
          onSuccess: () => {
            toast.success("Event updated!");
            navigate({ to: "/admin/events" });
          },
          onError: () => toast.error("Failed to update event."),
        },
      );
    }
  };

  const isPending = createEvent.isPending || updateEvent.isPending;

  if (mode === "edit" && loadingEvent) {
    return (
      <div data-ocid="admin.event_form.loading_state" className="space-y-6">
        <Skeleton className="h-8 w-48" />
        {
          // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
          Array.from({ length: 6 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
            <Skeleton key={`skeleton-${i}`} className="h-10 w-full" />
          ))
        }
      </div>
    );
  }

  return (
    <div data-ocid="admin.event_form.page" className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-black uppercase tracking-widest text-foreground">
          {mode === "new" ? "New Event" : "Edit Event"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "new"
            ? "Create a new event listing"
            : `Editing: ${existingEvent?.title ?? ""}`}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        data-ocid="admin.event_form"
        className="space-y-8"
      >
        {/* Basic Info */}
        <section className="rounded-sm border border-border bg-card p-6 space-y-5">
          <h2 className="font-display text-sm font-black uppercase tracking-widest text-foreground">
            Basic Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Event Title <span className="text-destructive">*</span>
              </Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="The Feelies 50th Anniversary"
                required
                className="border-input bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Artist <span className="text-destructive">*</span>
              </Label>
              <Input
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="The Feelies"
                required
                className="border-input bg-background"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Supporting Acts
              </Label>
              <Input
                value={supportingActs}
                onChange={(e) => setSupportingActs(e.target.value)}
                placeholder="Garcia Peoples, Other Band (comma-separated)"
                className="border-input bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Genre
              </Label>
              <Input
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="Alternative"
                className="border-input bg-background"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Age Restriction
              </Label>
              <Select
                value={ageRestriction}
                onValueChange={(v) => setAgeRestriction(v as AgeRestriction)}
              >
                <SelectTrigger className="border-input bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border bg-popover">
                  <SelectItem value={AgeRestriction.allAges}>
                    All Ages
                  </SelectItem>
                  <SelectItem value={AgeRestriction.eighteenPlus}>
                    18+
                  </SelectItem>
                  <SelectItem value={AgeRestriction.twentyOnePlus}>
                    21+
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        {/* Date & Time */}
        <section className="rounded-sm border border-border bg-card p-6 space-y-5">
          <h2 className="font-display text-sm font-black uppercase tracking-widest text-foreground">
            Date &amp; Time
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Date <span className="text-destructive">*</span>
              </Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="border-input bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Doors Time
              </Label>
              <Input
                value={doorsTime}
                onChange={(e) => setDoorsTime(e.target.value)}
                placeholder="7:00 PM"
                className="border-input bg-background"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Show Time <span className="text-destructive">*</span>
              </Label>
              <Input
                value={showTime}
                onChange={(e) => setShowTime(e.target.value)}
                placeholder="8:00 PM"
                required
                className="border-input bg-background"
              />
            </div>
          </div>
        </section>

        {/* Price Tiers */}
        <section
          data-ocid="admin.event_form.price_tiers_section"
          className="rounded-sm border border-border bg-card p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-black uppercase tracking-widest text-foreground">
              Price Tiers
            </h2>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addTier}
              className="gap-1.5 border-border text-xs font-semibold uppercase tracking-wider"
              data-ocid="admin.event_form.add_tier_button"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Tier
            </Button>
          </div>

          <div className="space-y-4">
            {tiers.map((tier, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: tiers reordering not supported
              // biome-ignore lint/suspicious/noArrayIndexKey: intentional
              <PriceTierRow
                key={`tier-${i}`}
                tier={tier}
                index={i + 1}
                onChange={(t) => updateTier(i, t)}
                onRemove={() => removeTier(i)}
                canRemove={tiers.length > 1}
              />
            ))}
          </div>

          {tiers.length === 0 && (
            <p className="text-sm text-muted-foreground">
              At least one tier required.
            </p>
          )}
        </section>

        {/* Image */}
        <section className="rounded-sm border border-border bg-card p-6 space-y-5">
          <h2 className="font-display text-sm font-black uppercase tracking-widest text-foreground">
            Event Image
          </h2>
          <ImageUploadField imageUrl={imageUrl} onUpload={setImageUrl} />
        </section>

        {/* Flags */}
        <section className="rounded-sm border border-border bg-card p-6 space-y-4">
          <h2 className="font-display text-sm font-black uppercase tracking-widest text-foreground">
            Settings
          </h2>
          <div className="flex items-center gap-3">
            <Checkbox
              id="just-announced"
              checked={isJustAnnounced}
              onCheckedChange={(v) => setIsJustAnnounced(Boolean(v))}
            />
            <Label
              htmlFor="just-announced"
              className="cursor-pointer text-sm font-medium text-foreground"
            >
              Mark as Just Announced
            </Label>
          </div>
          <div className="flex items-center gap-3">
            <Checkbox
              id="is-active"
              checked={isActive}
              onCheckedChange={(v) => setIsActive(Boolean(v))}
            />
            <Label
              htmlFor="is-active"
              className="cursor-pointer text-sm font-medium text-foreground"
            >
              Active (visible to public)
            </Label>
          </div>
        </section>

        <Separator className="bg-border" />

        <div className="flex items-center justify-end gap-4">
          <Button
            type="button"
            variant="ghost"
            className="border-border font-semibold uppercase tracking-wider"
            onClick={() => navigate({ to: "/admin/events" })}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isPending || tiers.length === 0}
            className="bg-primary font-semibold uppercase tracking-wider text-primary-foreground hover:bg-primary/90"
            data-ocid="admin.event_form.submit_button"
          >
            {isPending
              ? mode === "new"
                ? "Creating…"
                : "Saving…"
              : mode === "new"
                ? "Create Event"
                : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
