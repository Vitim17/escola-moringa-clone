import { Badge } from "@/components/ui/badge";

interface StatusBadgePremiumProps {
  active: boolean;
  activeLabel?: string;
  inactiveLabel?: string;
}

export function StatusBadgePremium({
  active,
  activeLabel = "Ativo",
  inactiveLabel = "Inativo",
}: StatusBadgePremiumProps) {
  return (
    <Badge
      variant="outline"
      className={
        active
          ? "border-brand-cyan/30 bg-brand-cyan/10 text-brand-blue"
          : "border-slate-300 bg-slate-100 text-slate-600"
      }
    >
      {active ? activeLabel : inactiveLabel}
    </Badge>
  );
}
