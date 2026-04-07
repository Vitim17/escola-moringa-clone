import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle2, Minus, Star, Zap } from "lucide-react";

const basicFeatures = [
  "Curso oficial (Arthur) — do solo à silagem",
  "Comunidade: pergunta, troca experiência, vê caso parecido",
  "Manuais oficiais para consultar no campo",
  "Aulas e contexto de mercado novos todo mês",
  "Loja oficial (insumos e materiais)",
];

const vipFeatures = [
  "Tudo do Básico — mesma base completa",
  "IARTHUR no WhatsApp — dúvidas de manejo, praga e colheita com resposta mais rápida",
  "Menos tempo parado entre dúvida e próxima ação segura",
  "Indicado para quem executa no campo e quer suporte mais próximo",
];

const comparisonRows = [
  {
    label: "Curso oficial completo",
    basic: "Incluso",
    vip: "Incluso",
    basicPositive: true,
    vipPositive: true,
  },
  {
    label: "Comunidade, manuais e loja",
    basic: "Incluso",
    vip: "Incluso",
    basicPositive: true,
    vipPositive: true,
  },
  {
    label: "Atualização mensal (aulas + mercado)",
    basic: "Incluso",
    vip: "Incluso",
    basicPositive: true,
    vipPositive: true,
  },
  {
    label: "IARTHUR no WhatsApp",
    basic: "Não incluso",
    vip: "Incluso — prioridade na resposta",
    basicPositive: false,
    vipPositive: true,
  },
  {
    label: "Perfil ideal",
    basic: "Autonomia com método e rede",
    vip: "Execução com suporte mais próximo",
    basicPositive: true,
    vipPositive: true,
  },
];

type LandingPricingProps = {
  /** Básico: signup interno ou checkout Cakto (URL absoluta) quando logado */
  basicHref: string;
  /** VIP: signup interno ou checkout Cakto (URL absoluta) quando logado */
  vipHref: string;
};

export function LandingPricing({ basicHref, vipHref }: LandingPricingProps) {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-col gap-4 sm:mb-10 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div>
          <p className="landing-eyebrow text-muted-foreground">Investimento</p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
            Dois planos. Decisão simples.
          </h2>
        </div>
        <p className="landing-subtle max-w-md lg:max-w-sm lg:text-right">
          Mesma base em ambos. O <strong className="font-semibold text-foreground">VIP</strong> adiciona{" "}
          <strong className="font-semibold text-amber-900">IARTHUR</strong> para quem precisa de linha direta na
          propriedade.
        </p>
      </div>

      <div className="mb-8 overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:mb-10">
        <div className="grid grid-cols-1 border-b border-border bg-muted/50 text-left text-[10px] font-bold uppercase tracking-wider text-foreground/55 sm:grid-cols-3 sm:text-xs">
          <div className="hidden sm:block sm:p-4" aria-hidden />
          <div className="border-t border-border p-3.5 sm:border-t-0 sm:border-l sm:p-4">Básico</div>
          <div className="border-t border-border bg-amber-500/[0.12] p-3.5 text-amber-950 sm:border-t-0 sm:border-l sm:p-4">
            VIP · recomendado
          </div>
        </div>
        {comparisonRows.map((row, idx) => (
          <div
            key={row.label}
            className={`grid grid-cols-1 border-b border-border/80 last:border-b-0 sm:grid-cols-3 ${idx % 2 === 1 ? "bg-muted/25" : ""}`}
          >
            <div className="p-3.5 text-sm font-medium text-foreground sm:p-4">{row.label}</div>
            <div className="flex gap-2 border-t border-border/80 p-3.5 text-sm text-foreground/75 sm:border-l sm:border-t-0 sm:p-4">
              {row.basicPositive ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
              ) : (
                <Minus className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden />
              )}
              {row.basic}
            </div>
            <div className="flex gap-2 border-t border-border/80 bg-amber-500/[0.05] p-3.5 text-sm font-medium text-foreground sm:border-l sm:border-t-0 sm:p-4">
              {row.vipPositive ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden />
              ) : (
                <Minus className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden />
              )}
              {row.vip}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-stretch gap-5 sm:gap-6 lg:grid-cols-2 lg:gap-8 lg:items-start">
        <div className="order-2 flex max-w-xl flex-col rounded-2xl border border-border bg-card/95 p-5 sm:p-7 lg:order-1 lg:mx-0">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-heading text-xl font-bold text-foreground md:text-2xl">Plano Básico</h3>
            <span className="rounded-md border border-border bg-muted/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Autonomia
            </span>
          </div>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-heading text-3xl font-bold tracking-tight text-primary tabular-nums sm:text-4xl">
              R$47
            </span>
            <span className="text-sm text-foreground/60">/mês</span>
          </div>
          <p className="mt-2 text-sm text-foreground/70">Formação completa + ecossistema. Você conduz no seu ritmo.</p>

          <ul className="mt-6 space-y-2">
            {basicFeatures.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <Button asChild variant="outline" size="lg" className="mt-8 w-full border-2 border-border min-h-12">
            {basicHref.startsWith("http") ? (
              <a href={basicHref} target="_blank" rel="noopener noreferrer">
                Assinar Básico — R$47/mês
              </a>
            ) : (
              <Link to={basicHref}>Assinar Básico — R$47/mês</Link>
            )}
          </Button>
        </div>

        <div className="relative order-1 flex flex-col overflow-hidden rounded-2xl border-2 border-amber-600/50 bg-gradient-to-b from-card via-amber-50/40 to-amber-100/20 p-5 shadow-[0_28px_70px_-26px_hsl(32_58%_26%_/_0.38)] sm:p-7 lg:order-2 lg:-mt-0.5">
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-amber-400/25 blur-3xl"
            aria-hidden
          />
          <Badge className="relative z-[1] w-fit border border-amber-900/15 bg-gradient-to-r from-amber-500 to-amber-600 text-[10px] font-bold uppercase tracking-wide text-amber-950">
            Recomendado para execução no campo
          </Badge>

          <div className="relative z-[1] mt-3 flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-xl font-bold text-foreground md:text-2xl">Plano VIP</h3>
            <Star className="h-5 w-5 fill-amber-500 text-amber-600" aria-hidden />
          </div>

          <div className="relative z-[1] mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="font-heading text-3xl font-bold tracking-tight text-amber-950 tabular-nums sm:text-4xl md:text-5xl">
              R$97
            </span>
            <span className="text-sm text-foreground/60">/mês</span>
            <span className="w-full rounded bg-amber-950/10 px-2 py-0.5 text-xs font-semibold text-amber-950 line-through decoration-amber-900/35 sm:ml-auto sm:w-auto">
              depois R$197
            </span>
          </div>
          <p className="relative z-[1] mt-2 text-xs font-medium text-amber-950/90">
            Condição especial para primeiros inscritos no VIP.
          </p>
          <p className="relative z-[1] mt-2 text-sm leading-relaxed text-foreground/85">
            Mesma base + <strong className="font-semibold text-foreground">IARTHUR</strong> quando manejo ou colheita
            não esperam.
          </p>

          <ul className="relative z-[1] mt-6 space-y-2">
            {vipFeatures.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm font-semibold text-foreground">
                <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <Button
            asChild
            variant="hero"
            size="lg"
            className="relative z-[1] mt-8 w-full min-h-[52px] py-5 text-base font-bold shadow-[0_18px_40px_-12px_hsl(32_72%_28%_/_0.5)]"
          >
            {vipHref.startsWith("http") ? (
              <a href={vipHref} target="_blank" rel="noopener noreferrer">
                Assinar VIP — R$97/mês
                <ArrowRight className="h-5 w-5" aria-hidden />
              </a>
            ) : (
              <Link to={vipHref}>
                Assinar VIP — R$97/mês
                <ArrowRight className="h-5 w-5" aria-hidden />
              </Link>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
