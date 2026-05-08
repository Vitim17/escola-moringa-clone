import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadgePremium } from "./StatusBadgePremium";
import { ThumbnailFrame } from "./ThumbnailFrame";

interface CourseHeroPremiumProps {
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  progressPercent?: number;
  meta?: ReactNode;
  primaryAction?: { label: string; onClick: () => void };
  secondaryAction?: ReactNode;
}

export function CourseHeroPremium({
  title,
  description,
  thumbnailUrl,
  progressPercent = 0,
  meta,
  primaryAction,
  secondaryAction,
}: CourseHeroPremiumProps) {
  return (
    <section className="overflow-hidden rounded-3xl border border-border/60 bg-white/90 shadow-card">
      <div className="grid gap-0 lg:grid-cols-[360px_1fr]">
        <ThumbnailFrame src={thumbnailUrl} alt={title} ratioClassName="aspect-[16/10] lg:aspect-auto lg:h-full" className="rounded-none lg:rounded-l-3xl lg:rounded-r-none" />
        <div className="space-y-4 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadgePremium active />
            {meta}
          </div>
          <h2 className="font-heading text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>
          <p className="max-w-3xl text-sm md:text-base text-muted-foreground">{description || "Sem descrição para este curso."}</p>
          <div className="space-y-1.5">
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-purple" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-xs text-muted-foreground">Progresso geral: {progressPercent}%</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {primaryAction ? <Button onClick={primaryAction.onClick}>{primaryAction.label}</Button> : null}
            {secondaryAction}
          </div>
        </div>
      </div>
    </section>
  );
}
