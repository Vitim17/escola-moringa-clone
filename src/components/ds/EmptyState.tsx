import * as React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  primaryAction?: { label: string; to?: string; onClick?: () => void };
  secondaryAction?: { label: string; to?: string; onClick?: () => void };
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      icon,
      title,
      description,
      primaryAction,
      secondaryAction,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        role="status"
        aria-label={title}
        className={cn(
          "flex flex-col items-center justify-center rounded-xl border border-border bg-muted/30 px-6 py-10 text-center",
          className
        )}
        {...props}
      >
        {icon && (
          <div
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            aria-hidden
          >
            {icon}
          </div>
        )}
        <h3 className="font-heading text-lg font-semibold text-foreground mb-1">
          {title}
        </h3>
        {description && (
          <p className="text-sm text-muted-foreground max-w-sm mb-6">
            {description}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {primaryAction &&
            (primaryAction.to ? (
              <Button asChild size="default" className="min-h-[40px] min-w-[44px]">
                <Link to={primaryAction.to}>{primaryAction.label}</Link>
              </Button>
            ) : (
              <Button
                size="default"
                onClick={primaryAction.onClick}
                className="min-h-[40px] min-w-[44px]"
              >
                {primaryAction.label}
              </Button>
            ))}
          {secondaryAction &&
            (secondaryAction.to ? (
              <Button asChild variant="outline" size="default" className="min-h-[40px] min-w-[44px]">
                <Link to={secondaryAction.to}>{secondaryAction.label}</Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="default"
                onClick={secondaryAction.onClick}
                className="min-h-[40px] min-w-[44px]"
              >
                {secondaryAction.label}
              </Button>
            ))}
        </div>
      </div>
    );
  }
);
EmptyState.displayName = "EmptyState";

export { EmptyState };
