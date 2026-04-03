import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ArrowRight, Leaf, Users, RefreshCw, Sparkles } from "lucide-react";

/** Banner institucional em public/ (arte ~1:1) */
const HERO_BANNER = "/Banner.png";

const HERO_BANNER_ALT =
  "Banner institucional da Escola da Moringa — hub de conhecimento agro";

function HeroBannerCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex flex-col overflow-hidden rounded-2xl border-2 border-amber-400/45 bg-agro-green-dark shadow-[0_24px_56px_-20px_rgba(0,0,0,0.52)] ring-1 ring-amber-500/30 lg:rounded-[1.5rem]",
        className
      )}
    >
      {/* Ligeiramente mais baixo que 1:1 + object-top corta a faixa inferior (ex.: marca d’água) */}
      <div className="relative aspect-[1/0.86] w-full shrink-0 overflow-hidden bg-gradient-to-br from-black/35 via-agro-green-dark to-agro-green-dark">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_100%,_hsl(38_45%_28%_/_0.12),_transparent_55%)]"
          aria-hidden
        />
        <img
          src={HERO_BANNER}
          alt={HERO_BANNER_ALT}
          className="relative z-[1] h-full w-full object-cover object-top"
          loading="eager"
          decoding="async"
        />
      </div>
      <div className="shrink-0 border-t border-amber-400/35 bg-agro-green-dark px-4 py-3 sm:px-5 sm:py-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200/90 sm:text-xs">
          Instituição de campo
        </p>
        <p className="mt-1 text-xs leading-snug text-primary-foreground/90 sm:text-sm">
          Conteúdo sério, linguagem de quem aplica. VIP com IARTHUR quando a urgência é na lavoura.
        </p>
      </div>
    </div>
  );
}

const proofChips = [
  { icon: Leaf, label: "Método oficial de campo" },
  { icon: Users, label: "Comunidade ativa" },
  { icon: RefreshCw, label: "Atualização mensal" },
  { icon: Sparkles, label: "Aplicação na propriedade" },
] as const;

type LandingHeroProps = {
  ctaLink: string;
};

export function LandingHero({ ctaLink }: LandingHeroProps) {
  return (
    <section
      className="relative isolate overflow-hidden bg-agro-green-dark py-10 text-primary-foreground sm:py-12 md:py-14 lg:py-16"
      aria-labelledby="landing-hero-heading"
    >
      <img
        src={HERO_BANNER}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-center opacity-[0.18] saturate-[0.9] sm:opacity-22 lg:object-right lg:opacity-[0.88] lg:[mask-image:linear-gradient(90deg,transparent_0%,black_50%)]"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-agro-green-dark/[0.98] via-agro-green-dark/92 to-agro-green-dark lg:bg-gradient-to-r lg:from-agro-green-dark lg:via-agro-green-dark/[0.93] lg:to-agro-green-dark/22"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_100%_0%,_hsl(38_55%_42%_/_0.12),_transparent_50%)]"
        aria-hidden
      />

      <div className="relative container">
        <div className="mb-6 flex items-center gap-3 sm:mb-8">
          <span className="brand-accent-rule shrink-0" aria-hidden />
          <span className="text-[10px] font-medium uppercase tracking-[0.28em] text-primary-foreground/65 sm:text-[11px]">
            Escola · campo · recorrência
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10 xl:gap-12">
          <div className="lg:col-span-6 xl:col-span-5">
            <Badge className="mb-3 border border-primary-foreground/12 bg-primary-foreground/[0.07] text-left text-[11px] font-normal leading-snug text-primary-foreground/95 hover:bg-primary-foreground/[0.07] sm:text-xs">
              Escola Moringa — assinatura com formação, comunidade e mercado
            </Badge>

            <h1
              id="landing-hero-heading"
              className="max-w-[22rem] font-heading text-balance text-[1.6rem] font-bold leading-[1.1] tracking-tight text-primary-foreground sm:max-w-xl sm:text-[1.85rem] md:text-3xl lg:max-w-[24rem] lg:text-[2.15rem] xl:max-w-2xl xl:text-[2.4rem]"
            >
              Método de campo, comunidade e mercado —{" "}
              <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-amber-400/85 bg-clip-text text-transparent">
                na mesma assinatura.
              </span>
            </h1>

            <p className="landing-lead mt-4 max-w-xl text-primary-foreground/92 [&_strong]:font-semibold [&_strong]:text-amber-200">
              <strong>O que é:</strong> ecossistema vivo — curso oficial com o Arthur, troca com quem produz e conteúdo
              novo todo mês. <strong>Para quem:</strong> produtores, técnicos e investidores que querem clareza na
              lavoura. <strong>Por que assinar:</strong> o agro não para; a Escola acompanha.{" "}
              <strong>VIP:</strong> IARTHUR no WhatsApp quando a decisão não pode esperar.
            </p>

            {/* Prova imediata — sem métricas inventadas */}
            <div
              className="mt-6 flex flex-wrap gap-2 sm:mt-7 sm:gap-2.5"
              role="list"
              aria-label="Por que confiar na proposta"
            >
              {proofChips.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  role="listitem"
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary-foreground/18 bg-primary-foreground/[0.08] px-3 py-1.5 text-[11px] font-medium text-primary-foreground/95 backdrop-blur-[2px] sm:text-xs"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 text-amber-200/90" aria-hidden />
                  {label}
                </span>
              ))}
            </div>

            <div className="mt-6 flex justify-center lg:hidden">
              <HeroBannerCard className="w-full max-w-[min(100%,20rem)] sm:max-w-[22rem]" />
            </div>

            <div className="mt-8 flex max-w-xl flex-col gap-2.5 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Button
                asChild
                variant="hero"
                size="xl"
                className="h-auto min-h-[54px] w-full px-8 py-3.5 text-base font-semibold shadow-[0_20px_44px_-14px_hsl(32_72%_28%_/_0.55)] ring-2 ring-amber-400/25 ring-offset-2 ring-offset-agro-green-dark sm:w-auto sm:px-10"
              >
                <a href="#planos">
                  Ver planos e valores
                  <ArrowRight className="h-5 w-5" aria-hidden />
                </a>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="h-10 w-full justify-center text-primary-foreground/75 hover:bg-primary-foreground/10 hover:text-primary-foreground sm:h-9 sm:w-auto sm:px-4"
              >
                <a href="#como-funciona">Como funciona a assinatura</a>
              </Button>
            </div>
            <p className="mt-3 text-sm text-primary-foreground/72">
              <a
                href="#o-que-recebe"
                className="font-medium text-primary-foreground/95 underline-offset-4 hover:text-amber-200 hover:underline"
              >
                O que está incluso
              </a>
              <span className="mx-2 text-primary-foreground/45" aria-hidden>
                ·
              </span>
              <Link
                to={ctaLink}
                className="font-medium text-primary-foreground/95 underline-offset-4 hover:text-amber-200 hover:underline"
              >
                Já sou aluno
              </Link>
            </p>
          </div>

          <div className="hidden lg:col-span-6 xl:col-span-7 lg:block">
            <div className="relative ml-auto w-full max-w-sm xl:max-w-md">
              <div
                className="absolute -inset-[2px] rounded-[1.55rem] bg-gradient-to-br from-amber-400/25 via-amber-400/5 to-transparent opacity-90"
                aria-hidden
              />
              <HeroBannerCard className="relative w-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
