import * as React from "react";
import { cn } from "@/lib/utils";
import { IconBadge } from "./IconBadge";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  label: string;
  value: string | number;
  /** 0-100 para barra de progresso opcional */
  progressPercent?: number | null;
  /** Classe da barra (ex: bg-primary) */
  progressBarClassName?: string;
  /** Para uso em hero escuro: texto e ícone em cor clara */
  inverted?: boolean;
}

const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      icon,
      label,
      value,
      progressPercent,
      progressBarClassName = "bg-primary",
      inverted,
      className,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl border border-border bg-card/80 p-4 shadow-[var(--shadow-card)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]",
          inverted &&
            "bg-white/10 border-white/20 [&_.text-muted-foreground]:text-primary-foreground/80 [&_.text-foreground]:text-primary-foreground [&_.text-primary]:text-primary-foreground",
          className
        )}
        {...props}
      >
        <div className="flex items-center gap-3">
          {icon && (
            <IconBadge
              icon={icon}
              variant={inverted ? "light" : "blue"}
              size="md"
              className={cn(inverted && "border-white/20 bg-white/18 text-white")}
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {label}
            </p>
            <p className="text-xl font-bold tabular-nums text-foreground">
              {value}
            </p>
          </div>
        </div>
        {progressPercent != null && (
          <div className={cn("mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted", inverted && "bg-white/20")}>
            <div
              className={cn("h-full rounded-full transition-all duration-500", progressBarClassName)}
              style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${label}: ${progressPercent}%`}
            />
          </div>
        )}
      </div>
    );
  }
);
StatCard.displayName = "StatCard";

export { StatCard };
