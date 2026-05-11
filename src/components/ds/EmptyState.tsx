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
          "surface-card flex flex-col items-center justify-center rounded-[var(--radius-card)] px-6 py-9 text-center sm:items-start sm:px-8 sm:text-left",
          className
        )}
        {...props}
      >
        {icon && (
          <span className="icon-circle icon-circle--accent mb-4 sm:mb-3" aria-hidden>
            {React.isValidElement(icon)
              ? icon
              : (() => {
                  const IconCmp = icon as React.ElementType;
                  return <IconCmp className="h-[18px] w-[18px]" strokeWidth={1.75} />;
                })()}
          </span>
        )}
        <h3 className="mb-1 font-heading text-lg font-bold tracking-tight text-[color:var(--text-primary)]">
          {title}
        </h3>
        {description && (
          <p className="mb-6 max-w-md text-sm leading-relaxed text-[color:var(--text-secondary)]">
            {description}
          </p>
        )}
        <div className="flex w-full max-w-md flex-wrap items-center justify-center gap-3 sm:justify-start">
          {primaryAction &&
            (primaryAction.to ? (
              <Button asChild variant="default" size="default" className="min-h-[40px] min-w-[44px]">
                <Link to={primaryAction.to}>{primaryAction.label}</Link>
              </Button>
            ) : (
              <Button
                variant="default"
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
