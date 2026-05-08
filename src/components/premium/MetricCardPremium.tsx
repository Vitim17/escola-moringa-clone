import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface MetricCardPremiumProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
}

export function MetricCardPremium({ label, value, icon: Icon }: MetricCardPremiumProps) {
  return (
    <Card className="border-border/60 bg-white/85 shadow-card backdrop-blur-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
          <div className="rounded-lg border border-brand-blue/15 bg-brand-blue/10 p-2">
            <Icon className="h-4 w-4 text-brand-blue" />
          </div>
        </div>
        <p className="mt-3 text-2xl font-bold text-foreground">{value}</p>
      </CardContent>
    </Card>
  );
}
