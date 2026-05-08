import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DataTablePremiumProps {
  children: ReactNode;
  className?: string;
}

export function DataTablePremium({ children, className }: DataTablePremiumProps) {
  return (
    <div className={cn("overflow-x-auto rounded-2xl border border-border/70 bg-white/85 shadow-card", className)}>
      {children}
    </div>
  );
}
