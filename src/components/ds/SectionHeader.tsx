import * as React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { IconBadge } from "./IconBadge";

export interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  /** Link "Ver tudo" - se não passar, não mostra o botão */
  actionHref?: string;
  actionLabel?: string;
}

const SectionHeader = React.forwardRef<HTMLDivElement, SectionHeaderProps>(
  ({ icon, title, actionHref, actionLabel = "Ver tudo", className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-row items-center justify-between gap-4 pb-2",
          className
        )}
        {...props}
      >
        <h2 className="font-heading text-lg font-semibold text-foreground flex items-center gap-2">
          {icon && <IconBadge icon={icon} size="sm" variant="cyan" />}
          {title}
        </h2>
        {actionHref && (
          <Button variant="ghost" size="sm" asChild className="shrink-0 focus-ring rounded-lg">
            <Link to={actionHref} className="inline-flex items-center gap-1">
              {actionLabel}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Button>
        )}
      </div>
    );
  }
);
SectionHeader.displayName = "SectionHeader";

export { SectionHeader };
