import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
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
    <Card className="group overflow-hidden border-[color:var(--card-border)] bg-[linear-gradient(180deg,#fff_0%,#fafbff_100%)] shadow-card transition-[transform,box-shadow] duration-200 hover:-translate-y-px hover:shadow-card-hover">
      <CardContent className="p-0">
        <ThumbnailFrame src={thumbnailUrl} alt={title} />
        <div className="border-t border-[color:var(--card-border)]/80 bg-white/90 p-5">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[color:var(--card-border)]/60 pb-3">
            <div className="min-w-0 flex-1 space-y-1">
              <h3 className="line-clamp-2 font-heading text-base font-semibold leading-snug text-[color:var(--text-main)] sm:text-[1.05rem]">
                {title}
              </h3>
              <p className="line-clamp-2 text-[13px] leading-relaxed text-[color:var(--text-secondary)]">
                {description || "Descrição não informada."}
              </p>
            </div>
            {status ?? <StatusBadgePremium active />}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-[color:var(--text-tertiary)]">
            <span className="tabular-nums text-[color:var(--text-secondary)]">{progressLabel}</span>
            <span className="tabular-nums text-brand-navy">{progressPercent}%</span>
          </div>
          <div className="mt-2 space-y-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-slate-100/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brand-navy via-brand-blue to-brand-purple transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-[color:var(--text-tertiary)]">Progresso no curso</p>
          </div>
          <Button asChild variant="outline" className="mt-4 w-full border-brand-navy/15 font-semibold text-brand-navy hover:border-brand-blue/30 hover:bg-brand-tinted/80">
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
