import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { ThumbnailFrame } from "./ThumbnailFrame";
import { StatusBadgePremium } from "./StatusBadgePremium";

interface CourseCardPremiumProps {
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  progressPercent: number;
  progressLabel: string;
  ctaLabel: string;
  to: string;
  status?: ReactNode;
}

export function CourseCardPremium({
  title,
  description,
  thumbnailUrl,
  progressPercent,
  progressLabel,
  ctaLabel,
  to,
  status,
}: CourseCardPremiumProps) {
  return (
    <Card className="group overflow-hidden border-border/60 bg-white/90 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl">
      <CardContent className="p-0">
        <ThumbnailFrame src={thumbnailUrl} alt={title} />
        <div className="space-y-4 p-5">
          <div className="space-y-1">
            <h3 className="line-clamp-1 font-heading text-lg font-semibold">{title}</h3>
            <p className="line-clamp-2 text-sm text-muted-foreground">{description || "Descrição não informada."}</p>
          </div>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="outline">{progressLabel}</Badge>
            {status ?? <StatusBadgePremium active />}
          </div>
          <div className="space-y-1.5">
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-cyan transition-all" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">{progressPercent}% concluído</p>
          </div>
          <Button asChild className="w-full">
            <Link to={to}>
              {ctaLabel}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
