import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  const navigate = useNavigate();

  const handleAction = () => {
    if (onAction) onAction();
    else if (actionTo) navigate({ to: actionTo });
  };

  return (
    <div
      className="flex flex-col items-center justify-center gap-4 py-20 text-center"
      data-ocid="empty_state"
    >
      {icon && (
        <div className="mb-2 text-primary/60 [&>svg]:h-12 [&>svg]:w-12">
          {icon}
        </div>
      )}
      <h3 className="font-display text-xl font-bold text-foreground">
        {title}
      </h3>
      {description && (
        <p className="max-w-sm font-body text-sm text-muted-foreground">
          {description}
        </p>
      )}
      {actionLabel && (
        <Button
          className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90"
          onClick={handleAction}
          data-ocid="empty_state.action_button"
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
