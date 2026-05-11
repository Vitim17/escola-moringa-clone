import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardPremiumProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  /** Tratamento do ícone — variar evita visual repetido de KPI */
  iconStyle?: "line" | "circle" | "corner" | "none";
  /** Texto curto opcional ao lado do valor (ex: "12% vs semana") */
  hint?: string;
  layout?: "row" | "stack";
  className?: string;
}

export function MetricCardPremium({
  label,
  value,
  icon: Icon,
  iconStyle = "line",
  hint,
  layout = "row",
  className,
}: MetricCardPremiumProps) {
  const renderIcon = () => {
    if (iconStyle === "none") return null;
    if (iconStyle === "circle") {
      return (
        <span className="icon-circle icon-circle--accent" aria-hidden>
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>
      );
    }
    if (iconStyle === "corner") {
      return (
        <span className="icon-corner" aria-hidden>
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </span>
      );
    }
    return <Icon className="icon-line-accent h-5 w-5" aria-hidden />;
  };

  if (layout === "stack") {
    return (
      <div className={cn("surface-card rounded-[var(--radius-card)] p-4 sm:p-5", className)}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">{label}</p>
          {renderIcon()}
        </div>
        <p className="mt-3 text-2xl font-bold tabular-nums tracking-tight text-[color:var(--text-primary)]">{value}</p>
        {hint ? <p className="mt-1 text-[11px] text-[color:var(--text-tertiary)]">{hint}</p> : null}
      </div>
    );
  }

  return (
    <div className={cn("surface-card rounded-[var(--radius-card)] p-4 sm:p-5", className)}>
      <div className="flex items-center gap-3">
        {renderIcon()}
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[color:var(--text-secondary)]">{label}</p>
          <p className="mt-0.5 text-xl font-bold tabular-nums leading-tight text-[color:var(--text-primary)] sm:text-[1.4rem]">{value}</p>
          {hint ? <p className="mt-0.5 text-[11px] text-[color:var(--text-tertiary)]">{hint}</p> : null}
        </div>
      </div>
    </div>
  );
}
