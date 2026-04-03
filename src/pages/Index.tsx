import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/hooks/useAuth";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingPricing } from "@/components/landing/LandingPricing";
import { LandingSocialProof } from "@/components/landing/LandingSocialProof";
import { SectionShell } from "@/components/landing/SectionShell";
import { LandingForWho } from "@/components/landing/LandingForWho";
import { LandingInstitutionalProof } from "@/components/landing/LandingInstitutionalProof";
import { LandingObjections } from "@/components/landing/LandingObjections";
import {
  Users,
  Award,
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Bot,
  GraduationCap,
  Landmark,
  Clock3,
  Shield,
  XCircle,
  BookOpen,
  LogIn,
  MessageCircle,
} from "lucide-react";

const howSubscriptionWorks = [
  {
    icon: LogIn,
    title: "Entre na Escola",
    desc: "Assinatura ativa libera trilha, manuais e comunidade.",
  },
  {
    icon: BookOpen,
    title: "Aplique no campo",
    desc: "Solo à silagem, no ritmo da sua operação.",
  },
  {
    icon: MessageCircle,
    title: "Rede e mercado",
    desc: "Comunidade + conteúdo e leitura novos todo mês.",
  },
  {
    icon: Bot,
    title: "VIP: IARTHUR",
    desc: "WhatsApp para dúvida urgente na lavoura — só no VIP.",
  },
];

const pillars = [
  {
    title: "Formação oficial",
    icon: GraduationCap,
    points: [
      "Curso com o Arthur: do solo à silagem, linguagem de campo",
      "Manuais na propriedade ou no celular",
      "Trilha que organiza a próxima decisão técnica",
    ],
  },
  {
    title: "Suporte e comunidade",
    icon: Users,
    points: [
      "Canal de alunos: troca real de experiência",
      "VIP: IARTHUR no WhatsApp quando aperta",
      "Menos só reprise de aula se o problema é hoje",
    ],
  },
  {
    title: "Inteligência contínua",
    icon: TrendingUp,
    points: [
      "Aulas novas todo mês",
      "Contexto: preço, fornecedor, tendência",
      "Recorrência que acompanha o setor",
    ],
  },
  {
    title: "Ferramentas e trajetória",
    icon: Sparkles,
    points: [
      "Certificação após regras do programa",
      "Loja oficial alinhada ao método",
      "Base para atuar com mais credibilidade",
    ],
  },
];

const subscriptionVsCourse = [
  {
    topic: "Depois do último módulo",
    curso: "Acabou; você fica sozinho com a safra.",
    assinatura: "Aulas novas, comunidade e mercado — relação viva.",
  },
  {
    topic: "Dúvida na lavoura",
    curso: "Achismo ou reprise de aula.",
    assinatura: "Comunidade + VIP com IARTHUR no WhatsApp.",
  },
  {
    topic: "Mercado e oportunidade",
    curso: "Por fora da plataforma.",
    assinatura: "Atualização dentro da assinatura, mês a mês.",
  },
];

const recurrenceLogic = [
  "O mercado da moringa muda — preço, demanda, fornecedor.",
  "Cada safra traz dúvidas novas; a assinatura acompanha o ciclo.",
  "Curso isolado envelhece; aqui entra conteúdo e contexto novos.",
];

const testimonials = [
  {
    tag: "Iniciante → resultado",
    name: "Carlos Mendes",
    role: "Produtor Rural — MG",
    text: "Antes da escola eu não sabia por onde começar. Hoje tenho uma lavoura produtiva e já vendo silagem na minha região.",
  },
  {
    tag: "Suporte que acelera",
    name: "Ana Paula",
    role: "Técnica Agrícola — GO",
    text: "Você aprende e já sai aplicando no campo. O suporte da comunidade e as respostas rápidas aceleram muito a execução.",
  },
  {
    tag: "Investidor mais seguro",
    name: "Roberto Silva",
    role: "Investidor Rural — SP",
    text: "Entrei para entender o mercado e hoje estou montando minha primeira produção de moringa com mais segurança.",
  },
  {
    tag: "Recorrência que paga",
    name: "Juliana Santos",
    role: "Consultora Técnica — BA",
    text: "A recorrência faz sentido porque sempre tem atualização útil. A formação contínua aumentou meu nível de atendimento.",
  },
];

const conversionFaq = [
  {
    q: "Isso é só um curso?",
    a: "Não. É assinatura: curso oficial, comunidade, manuais, loja e novidades com mercado todo mês. O VIP adiciona IARTHUR no WhatsApp para dúvidas práticas com resposta mais rápida.",
  },
  {
    q: "O que entra em cada plano?",
    a: "Básico e VIP têm a mesma base: formação, comunidade, manuais, loja e atualização mensal. Só no VIP entra o IARTHUR no WhatsApp para orientação mais ágil no campo.",
  },
  {
    q: "Serve para iniciante?",
    a: "Sim. A trilha começa no solo e avança até silagem e mercado. Quem já cultiva usa o mesmo método para corrigir rumo.",
  },
  {
    q: "Preciso já atuar na área?",
    a: "Não necessariamente. Investidores e iniciantes estruturam decisão; quem planta organiza manejo e mercado.",
  },
  {
    q: "Como funciona o IARTHUR?",
    a: "WhatsApp exclusivo do VIP: você relata o que vê na lavoura e recebe orientação prática para moringa, junto com aulas e comunidade.",
  },
  {
    q: "Por que continuar assinando?",
    a: "Safra, praga, preço e oportunidade não param. A Escola entrega aula nova e mercado — você não fica com pacote congelado.",
  },
  {
    q: "Cancelamento e certificação?",
    a: "Contrato mínimo 3 meses; depois cancela quando quiser. Certificação: após prazo e aprovação na prova, certificado por e-mail em até 30 dias.",
  },
  {
    q: "O que recebo ao entrar?",
    a: "Acesso à plataforma com trilha, manuais, comunidade e loja. No VIP, liberação do IARTHUR conforme onboarding.",
  },
];

const trustItems = [
  { icon: Landmark, title: "Pagamento", desc: "Boleto por e-mail, todo mês." },
  { icon: Clock3, title: "Contrato mínimo", desc: "3 meses; depois livre." },
  { icon: Shield, title: "Acesso", desc: "Plataforma após cadastro." },
  { icon: CheckCircle2, title: "Cancelamento", desc: "Após o mínimo, quando quiser." },
];

export default function Index() {
  const { user } = useAuth();
  const ctaLink = user ? "/dashboard" : "/auth?mode=signup";
  const basicHref = user
    ? `https://pay.cakto.com.br/34a972k?email=${encodeURIComponent(user.email ?? "")}`
    : "/auth?mode=signup";
  const vipHref = user
    ? `https://pay.cakto.com.br/r8obdri?email=${encodeURIComponent(user.email ?? "")}`
    : "/auth?mode=signup";

  return (
    <Layout>
      <div className="pb-[calc(4.25rem+env(safe-area-inset-bottom,0px))] md:pb-0">
        <LandingHero ctaLink={ctaLink} />

        {/* Como funciona — 4 passos, ritmo horizontal */}
        <SectionShell id="como-funciona" tone="cream" innerClassName="py-14 sm:py-16 md:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-4 lg:sticky lg:top-24">
              <p className="landing-eyebrow text-muted-foreground">Fluxo</p>
              <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Como a assinatura funciona
              </h2>
              <p className="landing-subtle mt-4 max-w-sm">
                Recorrência com sentido: ecossistema contínuo — não arquivo morto no HD.
              </p>
              <div className="brand-accent-rule mt-8 hidden lg:block" aria-hidden />
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-8 lg:gap-5">
              {howSubscriptionWorks.map((step, i) => (
                <div
                  key={step.title}
                  className="relative border-l-2 border-primary/25 pl-5 sm:pl-6"
                >
                  <span className="absolute -left-[9px] top-0 flex h-4 w-4 items-center justify-center rounded-full border-2 border-primary/40 bg-cream text-[10px] font-bold text-primary shadow-sm">
                    {i + 1}
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <step.icon className="h-4 w-4 text-primary" aria-hidden />
                  </div>
                  <h3 className="mt-3 font-heading text-base font-bold text-foreground">{step.title}</h3>
                  <p className="landing-subtle mt-2 text-sm sm:text-[0.9375rem]">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12 flex flex-wrap gap-3 border-t border-border/70 pt-10">
            <Button asChild variant="hero" size="lg" className="min-h-12">
              <a href="#planos">Ver planos e valores</a>
            </Button>
            <Button asChild variant="ghost" size="lg" className="min-h-12 text-foreground/70">
              <a href="#o-que-recebe">O que a assinatura inclui</a>
            </Button>
          </div>
        </SectionShell>

        <SectionShell id="para-quem" tone="light" innerClassName="py-14 sm:py-16 md:py-20 brand-leaf-mark">
          <LandingForWho />
        </SectionShell>

        {/* Curso vs assinatura */}
        <SectionShell id="por-que-assinatura" tone="forest" ornament innerClassName="py-14 sm:py-16 md:py-20 lg:py-24">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start lg:gap-14">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-foreground/70">
                Decisão
              </p>
              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl md:text-4xl">
                Assinatura viva — não curso isolado
              </h2>
              <ul className="mt-8 space-y-3">
                {recurrenceLogic.map((line) => (
                  <li key={line} className="flex gap-3 text-sm leading-relaxed text-primary-foreground/92">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="hero" size="lg" className="mt-10 min-h-12">
                <a href="#planos">Ver planos e valores</a>
              </Button>
            </div>
            <div className="overflow-hidden rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.06]">
              <div className="grid grid-cols-1 border-b border-primary-foreground/10 text-[10px] font-bold uppercase tracking-wider text-primary-foreground/70 sm:grid-cols-[1fr_1fr_1.05fr] sm:text-xs">
                <div className="hidden sm:block sm:p-4" aria-hidden />
                <div className="border-t border-primary-foreground/10 p-3 sm:border-l sm:border-t-0 sm:p-4">Curso isolado</div>
                <div className="border-t border-primary-foreground/10 bg-primary-foreground/[0.05] p-3 text-amber-200 sm:border-l sm:border-t-0 sm:p-4">
                  Escola Moringa
                </div>
              </div>
              {subscriptionVsCourse.map((row) => (
                <div
                  key={row.topic}
                  className="grid grid-cols-1 border-b border-primary-foreground/10 last:border-b-0 sm:grid-cols-[1fr_1fr_1.05fr]"
                >
                  <div className="p-3 text-sm font-medium text-primary-foreground sm:p-4">{row.topic}</div>
                  <div className="flex gap-2 border-t border-primary-foreground/10 p-3 text-sm text-primary-foreground/80 sm:border-l sm:border-t-0 sm:p-4">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300/75" aria-hidden />
                    <span>{row.curso}</span>
                  </div>
                  <div className="flex gap-2 border-t border-primary-foreground/10 bg-primary-foreground/[0.04] p-3 text-sm text-primary-foreground/95 sm:border-l sm:border-t-0 sm:p-4">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
                    <span>{row.assinatura}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </SectionShell>

        {/* Pilares + autoridade — um bloco, dois ritmos */}
        <SectionShell id="o-que-recebe" tone="muted" innerClassName="py-14 sm:py-16 md:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl bg-agro-green-dark px-6 py-8 text-primary-foreground shadow-lg sm:px-8 sm:py-10">
                <div
                  className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl"
                  aria-hidden
                />
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary-foreground/65">
                  Confiança
                </p>
                <h2 className="mt-3 font-heading text-xl font-bold leading-tight text-primary-foreground sm:text-2xl">
                  Método de campo, instituição séria
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-primary-foreground/90">
                  O curso oficial com o Arthur nasce da prática na propriedade — solo à silagem, sem discurso genérico.
                  A Escola Moringa reúne formação, comunidade ativa e atualização mensal para quem trata moringa como
                  negócio ou projeto de vida.
                </p>
                <ul className="mt-6 space-y-3 border-t border-primary-foreground/15 pt-6 text-sm text-primary-foreground/92">
                  <li className="flex gap-2">
                    <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-amber-200/90" aria-hidden />
                    <span>Referência técnica ancorada no que se faz no campo</span>
                  </li>
                  <li className="flex gap-2">
                    <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-amber-200/90" aria-hidden />
                    <span>Ecossistema pensado para acompanhar o produtor além do primeiro acesso</span>
                  </li>
                  <li className="flex gap-2">
                    <Award className="mt-0.5 h-4 w-4 shrink-0 text-amber-200/90" aria-hidden />
                    <span>Trilha que liga técnica à decisão; VIP com canal mais próximo na urgência</span>
                  </li>
                </ul>
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className="landing-eyebrow text-muted-foreground">O que você leva</p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-foreground sm:text-3xl">Quatro pilares da assinatura</h3>
              <div className="mt-8 space-y-0 divide-y divide-border/90 border-t border-border/90">
                {pillars.map((pillar) => (
                  <div key={pillar.title} className="flex gap-4 py-7 first:pt-6">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.06]">
                      <pillar.icon className="h-5 w-5 text-primary" aria-hidden />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-heading text-lg font-bold text-foreground">{pillar.title}</h4>
                      <ul className="mt-3 space-y-2">
                        {pillar.points.map((point) => (
                          <li key={point} className="flex gap-2 text-sm leading-relaxed text-foreground/75">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary/45" aria-hidden />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionShell>

        <SectionShell id="formacao-viva" tone="light" innerClassName="py-14 sm:py-16 md:py-20">
          <LandingInstitutionalProof />
        </SectionShell>

        <SectionShell id="depoimentos" tone="cream" innerClassName="py-14 sm:py-16 md:py-24">
          <LandingSocialProof
            testimonials={testimonials}
            eyebrow="Antes do plano"
            title="Quem assina, aplica"
            subtitle="Leitura rápida por tipo de resultado — depois compare Básico e VIP com calma."
          />
        </SectionShell>

        <SectionShell id="planos" tone="light" innerClassName="py-14 sm:py-16 md:py-24">
          <LandingPricing basicHref={basicHref} vipHref={vipHref} />
        </SectionShell>

        <SectionShell id="faq" tone="muted" innerClassName="py-14 sm:py-16 md:py-24">
          <LandingObjections trustItems={trustItems} faqItems={conversionFaq} />
        </SectionShell>

        <section className="relative overflow-hidden bg-agro-green-dark text-primary-foreground">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_hsl(38_65%_42%_/_0.12),_transparent_55%)]"
            aria-hidden
          />
          <div className="container relative py-14 sm:py-16 md:py-20">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary-foreground/70">
                Próximo passo
              </p>
              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-primary-foreground sm:text-3xl md:text-4xl">
                Mesma jornada: método, rede e mercado — com ou sem IARTHUR no WhatsApp
              </h2>
              <p className="landing-lead mx-auto mt-4 max-w-xl text-primary-foreground/92">
                O <strong className="font-semibold text-amber-200">VIP</strong> é o caminho natural se você executa no
                campo e quer resposta mais rápida. O <strong className="font-semibold text-primary-foreground">Básico</strong> cobre quem se organiza bem com a comunidade.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
              <div className="rounded-xl border border-primary-foreground/15 bg-primary-foreground/[0.05] p-5 sm:p-6">
                <p className="text-[10px] font-bold uppercase tracking-wider text-primary-foreground/75">Básico</p>
                <p className="mt-1 font-heading text-lg font-bold text-primary-foreground">R$37/mês</p>
                <p className="mt-2 text-sm text-primary-foreground/85">Formação + ecossistema. Autonomia com método.</p>
              </div>
              <div className="rounded-xl border-2 border-amber-400/40 bg-gradient-to-b from-amber-400/10 to-primary-foreground/[0.06] p-5 shadow-md sm:p-6">
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-200">VIP · recomendado</p>
                <p className="mt-1 font-heading text-lg font-bold text-primary-foreground">R$97/mês</p>
                <p className="mt-2 text-sm text-primary-foreground/90">
                  Tudo do Básico + <strong className="font-semibold text-amber-200">IARTHUR</strong>.
                </p>
              </div>
            </div>

            <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:mx-auto sm:mt-12 sm:max-w-lg sm:flex-row sm:items-center sm:gap-4">
              <Button
                asChild
                variant="hero"
                size="xl"
                className="h-auto min-h-[52px] w-full px-8 font-bold shadow-[0_18px_40px_-12px_hsl(32_72%_28%_/_0.55)] sm:flex-1"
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
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-auto min-h-[48px] w-full border-primary-foreground/35 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 sm:w-auto"
              >
                <a href="#planos">Rever tabela de planos</a>
              </Button>
            </div>
          </div>
        </section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-12px_40px_-16px_rgba(0,0,0,0.1)] backdrop-blur-md md:hidden">
        <div className="container flex min-h-[3.25rem] items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Planos</p>
            <p className="truncate text-sm font-semibold text-foreground">VIP recomendado</p>
          </div>
          <Button asChild variant="hero" size="sm" className="h-11 min-w-[7.25rem] shrink-0 px-4">
            <a href="#planos">Ver planos</a>
          </Button>
        </div>
      </div>
    </Layout>
  );
}
