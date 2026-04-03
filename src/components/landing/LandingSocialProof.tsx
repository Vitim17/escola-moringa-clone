import { Badge } from "@/components/ui/badge";
import { Star, Quote } from "lucide-react";

export type LandingTestimonial = {
  tag: string;
  name: string;
  role: string;
  text: string;
};

type LandingSocialProofProps = {
  testimonials: LandingTestimonial[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
};

export function LandingSocialProof({
  testimonials,
  eyebrow = "Confiança",
  title = "Quem assina, aplica",
  subtitle = "Relatos por tipo de resultado — leitura rápida antes de escolher o plano.",
}: LandingSocialProofProps) {
  const [featured, ...rest] = testimonials;
  if (!featured) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="max-w-xl">
          <p className="landing-eyebrow text-muted-foreground">{eyebrow}</p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
            {title}
          </h2>
        </div>
        <p className="landing-subtle mt-4 max-w-md lg:mt-0 lg:text-right">{subtitle}</p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-10 lg:items-start">
        <article className="relative lg:col-span-7">
          <div
            className="absolute -left-1 top-0 hidden h-full w-1 rounded-full bg-gradient-to-b from-amber-500/90 via-amber-500/40 to-primary/30 sm:block"
            aria-hidden
          />
          <div className="border border-border/70 bg-card py-8 pl-0 sm:border-l-0 sm:pl-8 sm:shadow-sm">
            <Quote className="absolute right-6 top-6 h-12 w-12 text-primary/[0.07] sm:right-8 sm:top-8" aria-hidden />
            <Badge
              variant="outline"
              className="mb-4 border-primary/25 bg-primary/[0.04] text-xs font-semibold text-primary"
            >
              {featured.tag}
            </Badge>
            <div className="flex gap-0.5" aria-label="Avaliação 5 estrelas">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-500/90 text-amber-600" aria-hidden />
              ))}
            </div>
            <blockquote className="relative mt-5 text-pretty text-lg font-medium leading-[1.55] text-foreground sm:text-xl">
              “{featured.text}”
            </blockquote>
            <footer className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/60 pt-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary font-heading text-sm font-bold text-primary-foreground">
                {featured.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")}
              </div>
              <div>
                <p className="font-heading text-sm font-semibold text-foreground">{featured.name}</p>
                <p className="text-xs text-foreground/65">{featured.role}</p>
              </div>
              <span className="w-full text-[10px] font-semibold uppercase tracking-wider text-foreground/45 sm:ml-auto sm:w-auto">
                Relato de assinante
              </span>
            </footer>
          </div>
        </article>

        <div className="flex flex-col gap-0 divide-y divide-border/80 border-t border-border/80 lg:col-span-5 lg:border-t-0 lg:pt-1">
          {rest.map((item) => (
            <article key={item.name} className="py-6 first:pt-0 last:pb-0 sm:py-7">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-primary/90">{item.tag}</span>
                <div className="flex gap-0.5 opacity-75" aria-hidden>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-amber-500/85 text-amber-600" />
                  ))}
                </div>
              </div>
              <p className="mt-3 text-sm font-medium leading-relaxed text-foreground/88">“{item.text}”</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-xs font-bold text-primary">
                  {item.name
                    .split(" ")
                    .map((p) => p[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.name}</p>
                  <p className="text-xs text-foreground/60">{item.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
