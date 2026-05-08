import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderPremiumProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeaderPremium({ title, subtitle, actions, className }: PageHeaderPremiumProps) {
  return (
    <header className={cn("flex flex-wrap items-start justify-between gap-3", className)}>
      <div className="space-y-1">
        <h1 className="font-heading text-2xl md:text-3xl font-bold tracking-tight text-foreground">{title}</h1>
        {subtitle ? <p className="text-sm md:text-base text-muted-foreground">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
