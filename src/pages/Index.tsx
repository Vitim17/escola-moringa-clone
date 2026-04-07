import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/hooks/useAuth";
import { caktoPlanUrl } from "@/lib/checkout";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingFounders } from "@/components/landing/LandingFounders";
import { LandingGallery } from "@/components/landing/LandingGallery";
import { LandingMap } from "@/components/landing/LandingMap";
import { LandingSocialLinks } from "@/components/landing/LandingSocialLinks";
import { useEffect, useRef, useState } from "react";

const howSubscriptionWorks = [
  { icon: "fa-solid fa-right-to-bracket", title: "1. Entre na Escola", desc: "Assinatura ativa libera trilha, manuais e comunidade." },
  { icon: "fa-solid fa-book-open", title: "2. Aplique no Campo", desc: "Solo à silagem, no ritmo da sua operação." },
  { icon: "fa-solid fa-comments", title: "3. Rede e Mercado", desc: "Comunidade + conteúdo e leitura novos todo mês." },
  { icon: "fa-solid fa-robot", title: "4. VIP: IARTHUR", desc: "WhatsApp para dúvida urgente na lavoura — só no VIP." },
];

const profiles = [
  { title: "Começar do Zero", desc: "Trilha desde o solo, sem atalhos que viram custo depois. Ideal para quem está planejando." },
  { title: "Já Cultivo Moringa", desc: "Organizar manejo, colheita e mercado com método validado para escalar a produção." },
  { title: "Busco Mais Segurança", desc: "Saber exatamente o próximo passo e onde buscar apoio quando a dúvida surgir." },
  { title: "Acompanho o Mercado", desc: "Contexto novo todo mês: preço, demanda e oportunidade para investidores." },
];

const subscriptionVsCourse = [
  { topic: "Após o último módulo", curso: "Acabou; você fica sozinho", assinatura: "Aulas novas, comunidade e mercado vivos" },
  { topic: "Dúvida na lavoura", curso: "Achismo ou reprise de aula", assinatura: "Comunidade + VIP com IARTHUR" },
  { topic: "Mercado e oportunidade", curso: "Por fora da plataforma", assinatura: "Atualização dentro da assinatura" },
  { topic: "Suporte contínuo", curso: "Nenhum após o curso", assinatura: "Comunidade ativa + canal VIP" },
];

const pillars = [
  { icon: "fa-solid fa-graduation-cap", title: "Formação", desc: "Curso com Arthur: do solo à silagem. Manuais na propriedade ou no celular. Trilha que organiza a decisão técnica." },
  { icon: "fa-solid fa-headset", title: "Suporte", desc: "Canal de alunos: troca real. VIP: IARTHUR no WhatsApp. Menos \"onde acho resposta\" quando o problema é hoje." },
  { icon: "fa-solid fa-chart-line", title: "Inteligência", desc: "Aulas novas todo mês. Contexto: preço, fornecedor, tendência. Recorrência que acompanha o setor." },
  { icon: "fa-solid fa-toolbox", title: "Ferramentas", desc: "Certificação após regras do programa. Loja oficial alinhada ao método. Base para atuar com credibilidade." },
];

const testimonials = [
  { name: "Carlos Mendes", initials: "CM", role: "Produtor Rural — MG", text: "Antes da escola eu não sabia por onde começar. Hoje tenho uma lavoura produtiva e já vendo silagem na minha região." },
  { name: "Ana Paula", initials: "AP", role: "Técnica Agrícola — GO", text: "Você aprende e já sai aplicando no campo. O suporte da comunidade e as respostas rápidas aceleram muito a execução." },
  { name: "Roberto Silva", initials: "RS", role: "Investidor Rural — SP", text: "Entrei para entender o mercado e hoje estou montando minha primeira produção de moringa com mais segurança." },
  { name: "Juliana Santos", initials: "JS", role: "Consultora Técnica — BA", text: "A recorrência faz sentido porque sempre tem atualização útil. A formação contínua aumentou meu nível de atendimento." },
];

const faqItems = [
  { q: "Isso é só um curso?", a: "Não. É um ecossistema: curso oficial + comunidade ativa + atualização mensal de mercado. Recorrência que faz sentido porque o agro não para." },
  { q: "O que entra em cada plano?", a: "Ambos incluem: curso completo, comunidade, manuais, loja e atualização mensal. O VIP adiciona IARTHUR no WhatsApp — canal direto com Arthur para dúvidas de campo." },
  { q: "Serve para iniciante?", a: "Sim. A trilha começa pelo solo e avança até silagem e mercado. Sem atalhos que viram custo depois." },
  { q: "Preciso já atuar na área?", a: "Não. Temos produtores, técnicos e investidores que entraram sem experiência prévia com moringa." },
  { q: "Como funciona o IARTHUR?", a: "É o canal de IA com a base do Arthur + WhatsApp VIP. No plano VIP, você tem acesso ao WhatsApp para dúvidas urgentes de manejo, praga e colheita." },
  { q: "Por que continuar assinando?", a: "Porque o mercado muda. Preço, demanda, fornecedor — tudo atualiza. A assinatura acompanha seu ciclo, não encerra após o último módulo." },
  { q: "Como funciona o cancelamento?", a: "Contrato mínimo de 3 meses. Após esse período, cancela quando quiser, sem burocracia." },
  { q: "O que recebo ao entrar?", a: "Acesso imediato à plataforma, trilha completa, comunidade de alunos e manuais oficiais. VIP libera também o canal WhatsApp com Arthur." },
];

const basicFeatures = [
  "Curso oficial completo",
  "Comunidade de alunos",
  "Manuais técnicos",
  "Atualização mensal (aulas + mercado)",
  "Acesso à Loja Oficial",
];

const vipFeatures = [
  "Tudo do Plano Básico",
  "IARTHUR no WhatsApp",
  "Resposta mais rápida",
  "Suporte prioritário",
  "Orientação de manejo urgente",
];

function useRevealOnScroll(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const els = ref.current?.querySelectorAll(".reveal-on-scroll");
    if (!els) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("active")),
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ref]);
}

function FaqAccordion({ items }: { items: { q: string; a: string }[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="divide-y divide-[#e5e5e5] overflow-hidden rounded-xl bg-white shadow-md">
      {items.map((item, i) => (
        <div key={item.q}>
          <button
            type="button"
            className={`flex min-h-12 w-full items-center justify-between gap-3 px-4 py-4 text-left text-sm font-semibold transition-colors hover:bg-[#f8f6f0] sm:min-h-14 sm:px-6 sm:py-5 sm:text-base ${openIndex === i ? "bg-[#f8f6f0]" : ""}`}
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
          >
            <span className="min-w-0 flex-1 pr-1">{item.q}</span>
            <i className={`fa-solid fa-chevron-down shrink-0 text-sm text-[#c8a84b] transition-transform duration-300 ${openIndex === i ? "rotate-180" : ""}`} />
          </button>
          <div
            className={`overflow-hidden px-4 transition-all duration-300 sm:px-6 ${openIndex === i ? "max-h-[min(70vh,28rem)] pb-4 sm:pb-6" : "max-h-0 pb-0"}`}
          >
            <p className="text-sm leading-relaxed text-[#1c1c1c]/70 sm:text-[0.9375rem]">{item.a}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Index() {
  const { user } = useAuth();
  const basicPayUrl = caktoPlanUrl("basic", user?.email);
  const vipPayUrl = caktoPlanUrl("vip", user?.email);
  const signUpUrl = "/auth?mode=signup";
  const basicPlanHref = user ? basicPayUrl : signUpUrl;
  const vipPlanHref = user ? vipPayUrl : signUpUrl;

  const proofRef = useRef<HTMLDivElement>(null);
  const ecosystemRef = useRef<HTMLElement>(null);
  const stepsRef = useRef<HTMLElement>(null);
  const forWhomRef = useRef<HTMLElement>(null);
  const decisionRef = useRef<HTMLElement>(null);
  const pillarsRef = useRef<HTMLElement>(null);
  const testimonialsRef = useRef<HTMLElement>(null);
  const pricingRef = useRef<HTMLElement>(null);
  const faqRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLElement>(null);

  useRevealOnScroll(proofRef as React.RefObject<HTMLElement>);
  useRevealOnScroll(ecosystemRef);
  useRevealOnScroll(stepsRef);
  useRevealOnScroll(forWhomRef);
  useRevealOnScroll(decisionRef);
  useRevealOnScroll(pillarsRef);
  useRevealOnScroll(testimonialsRef);
  useRevealOnScroll(pricingRef);
  useRevealOnScroll(faqRef);
  useRevealOnScroll(ctaRef);

  return (
    <Layout>
      {/* ===== HERO ===== */}
      <LandingHero />

      {/* ===== PROVA SOCIAL (barra de stats) ===== */}
      <div ref={proofRef} id="proof" className="bg-[#1a3d28] py-8 text-white sm:py-10">
        <div className="container mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-6 px-4 sm:gap-10 sm:px-5 md:gap-16">
          {[
            { number: "500+", label: "Alunos Ativos" },
            { number: "4", label: "Pilares de Formação" },
            { number: "12+", label: "Meses de Conteúdo" },
            { number: "1", label: "Canal VIP com Arthur" },
          ].map((stat) => (
            <div key={stat.label} className="reveal-on-scroll text-center">
              <span className="block font-heading text-2xl font-bold text-[#c8a84b] sm:text-3xl">{stat.number}</span>
              <span className="text-sm text-white/75">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ===== FUNDADORES / QUEM SOMOS ===== */}
      <LandingFounders />

      {/* ===== ECOSSISTEMA ===== */}
      <section ref={ecosystemRef} id="about" className="bg-[#f8f6f0] py-12 md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-8 text-center md:mb-12">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">O Ecossistema</span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
              Não é só um curso. É um ecossistema vivo.
            </h2>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="reveal-on-scroll">
              <p className="text-sm leading-relaxed text-[#1c1c1c]/75 sm:text-base">
                O mercado da moringa muda rápido. Preços flutuam, novas demandas surgem e técnicas de
                campo são aprimoradas.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#1c1c1c]/75 sm:text-base">
                Um curso isolado entrega conhecimento estático, que envelhece. A
                <strong className="text-[#1c1c1c]"> Escola Mestres da Moringa</strong> foi desenhada como uma
                assinatura para acompanhar o ciclo real da sua produção.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#1c1c1c]/75 sm:text-base">
                Aqui você une o <strong className="text-[#1c1c1c]">Método de Campo</strong> (do solo à silagem), uma
                <strong className="text-[#1c1c1c]"> Comunidade Ativa</strong> para não caminhar sozinho e a
                <strong className="text-[#1c1c1c]"> Inteligência de Mercado</strong> para vender melhor.
              </p>
            </div>

            <div className="space-y-4">
              {[
                { icon: "fa-solid fa-graduation-cap", title: "Formação Oficial", desc: "Curso com Arthur: do solo à silagem, linguagem de campo. Manuais prontos para a propriedade." },
                { icon: "fa-solid fa-users", title: "Comunidade Ativa", desc: "Canal de alunos: troca real de experiência. Quem produz responde quem começa." },
                { icon: "fa-solid fa-chart-line", title: "Mercado todo mês", desc: "Preço, fornecedor, tendência. O contexto que o produtor precisa pra decidir." },
                { icon: "fa-solid fa-robot", title: "IARTHUR no WhatsApp", desc: "Dúvida urgente na lavoura? Canal direto com Arthur para resposta mais rápida. Exclusivo VIP.", isVip: true },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className={`reveal-on-scroll flex flex-col gap-4 rounded-lg p-4 shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md sm:flex-row sm:gap-5 sm:p-5 ${
                    feature.isVip
                      ? "border-2 border-[#c8a84b] bg-gradient-to-r from-white to-[#fffaf0]"
                      : "bg-white"
                  }`}
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#0f2d1a] text-[#c8a84b]">
                    <i className={`${feature.icon} text-lg`} />
                  </div>
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#0f2d1a]">{feature.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#1c1c1c]/70">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== COMO FUNCIONA (Steps) ===== */}
      <section ref={stepsRef} className="bg-[#0f2d1a] py-12 text-white md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-4 text-center">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">O Fluxo</span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold sm:text-3xl md:text-4xl">
              Como a assinatura funciona
            </h2>
            <p className="reveal-on-scroll mx-auto mt-4 max-w-xl px-1 text-sm text-white/75 sm:text-base">
              Recorrência com sentido: ecossistema contínuo — não arquivo morto no HD.
            </p>
          </div>

          <div className="relative mt-10 flex flex-wrap justify-between gap-8 sm:mt-14 md:mt-16 lg:flex-nowrap">
            <div className="absolute left-12 right-12 top-10 hidden h-[2px] bg-white/20 lg:block" />
            {howSubscriptionWorks.map((step) => (
              <div key={step.title} className="reveal-on-scroll relative z-10 w-full text-center sm:w-[calc(50%-1rem)] lg:w-1/4">
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#c8a84b] bg-[#1a3d28]">
                  <i className={`${step.icon} text-2xl text-[#c8a84b]`} />
                </div>
                <h3 className="font-heading text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm text-white/70">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PARA QUEM ===== */}
      <section ref={forWhomRef} id="for-whom" className="bg-[#f8f6f0] py-12 md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-8 text-center md:mb-12">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">
              Identifique seu Cenário
            </span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
              A Escola serve quem quer produzir com clareza
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {profiles.map((p) => (
              <div
                key={p.title}
                className="reveal-on-scroll rounded-xl bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg sm:p-8"
              >
                <h3 className="font-heading text-xl font-bold text-[#0f2d1a]">{p.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#1c1c1c]/70">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== DECISÃO: Curso vs Assinatura ===== */}
      <section ref={decisionRef} className="bg-white py-12 md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-8 text-center md:mb-12">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">A Decisão</span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
              Assinatura viva — não curso isolado
            </h2>
            <p className="reveal-on-scroll mx-auto mt-4 max-w-xl px-1 text-sm text-[#1c1c1c]/70 sm:text-base">
              O agro não para. Por que seu conhecimento pararia?
            </p>
          </div>

          <div className="reveal-on-scroll -mx-1 overflow-x-auto overscroll-x-contain px-1 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[520px] overflow-hidden rounded-xl bg-white text-left shadow-md md:min-w-0">
              <thead>
                <tr>
                  <th className="bg-[#f8f6f0] px-3 py-3 text-xs font-bold text-[#1c1c1c] sm:px-6 sm:py-4 sm:text-sm">Recurso</th>
                  <th className="bg-[#f8f6f0] px-3 py-3 text-xs font-bold text-[#1c1c1c] sm:px-6 sm:py-4 sm:text-sm">❌ Curso</th>
                  <th className="bg-[#0f2d1a] px-3 py-3 text-xs font-bold text-white sm:px-6 sm:py-4 sm:text-sm">✅ Escola</th>
                </tr>
              </thead>
              <tbody>
                {subscriptionVsCourse.map((row) => (
                  <tr key={row.topic} className="border-t border-[#e5e5e5]">
                    <td className="px-3 py-3 text-xs font-medium text-[#1c1c1c] sm:px-6 sm:py-4 sm:text-sm">{row.topic}</td>
                    <td className="px-3 py-3 text-xs text-[#1c1c1c]/70 sm:px-6 sm:py-4 sm:text-sm">{row.curso}</td>
                    <td className="bg-[#c8a84b]/5 px-3 py-3 text-xs font-medium text-[#1c1c1c] sm:px-6 sm:py-4 sm:text-sm">{row.assinatura}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 text-center">
            <a
              href="#plans"
              className="inline-flex min-h-11 w-full max-w-sm items-center justify-center rounded bg-gradient-to-r from-[#c8a84b] via-[#e6c547] to-[#c8a84b] px-6 py-3.5 text-sm font-semibold text-[#0f2d1a] transition-all hover:-translate-y-0.5 hover:shadow-lg sm:min-h-12 sm:w-auto sm:max-w-none sm:px-8 sm:py-4 sm:text-base"
            >
              Quero a Escola Moringa →
            </a>
          </div>
        </div>
      </section>

      {/* ===== 4 PILARES ===== */}
      <section ref={pillarsRef} id="o-que-recebe" className="bg-[#0f2d1a] py-12 text-white md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-8 text-center md:mb-12">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">
              O Que Você Leva
            </span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold sm:text-3xl md:text-4xl">
              Quatro pilares da assinatura
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="reveal-on-scroll rounded-lg border border-white/10 bg-white/5 p-5 transition-transform hover:-translate-y-1 sm:p-8"
              >
                <i className={`${pillar.icon} mb-4 text-2xl text-[#c8a84b]`} />
                <h3 className="font-heading text-xl font-bold text-[#c8a84b]">{pillar.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== GALERIA ===== */}
      <LandingGallery />

      {/* ===== MAPA ===== */}
      <LandingMap />

      {/* ===== DEPOIMENTOS ===== */}
      <section ref={testimonialsRef} id="depoimentos" className="bg-[#f8f6f0] py-12 md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-8 text-center md:mb-12">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">
              Quem Assina, Aplica
            </span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
              Antes do plano, leia o resultado
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t) => (
              <div key={t.name} className="reveal-on-scroll rounded-xl bg-white p-5 shadow-sm sm:p-8">
                <div className="mb-4 flex gap-0.5 text-amber-500">
                  {"★★★★★".split("").map((_, i) => (
                    <span key={i}>★</span>
                  ))}
                </div>
                <p className="text-sm italic leading-relaxed text-[#1c1c1c]/80">"{t.text}"</p>
                <div className="mt-6 flex items-center gap-3 border-t border-[#e5e5e5] pt-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0f2d1a] text-xs font-bold text-white">
                    {t.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1c1c1c]">{t.name}</p>
                    <p className="text-xs text-[#1c1c1c]/60">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== PRICING ===== */}
      <section ref={pricingRef} id="plans" className="bg-white py-12 md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-8 text-center md:mb-12">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">Investimento</span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
              Dois planos. Decisão simples.
            </h2>
            <p className="reveal-on-scroll mx-auto mt-4 max-w-xl px-1 text-sm text-[#1c1c1c]/70 sm:text-base">
              Mesma base em ambos. O VIP adiciona IARTHUR para quem precisa de linha direta na propriedade.
            </p>
          </div>

          <div className="mx-auto flex max-w-[850px] flex-col items-stretch justify-center gap-6 lg:flex-row">
            {/* Plano Básico */}
            <div className="reveal-on-scroll flex w-full flex-col rounded-2xl bg-white p-6 shadow-lg sm:p-8 lg:max-w-[400px]">
              <h3 className="font-heading text-xl font-bold text-[#0f2d1a] sm:text-2xl">Plano Básico</h3>
              <p className="mt-1 text-sm text-[#1c1c1c]/60">Autonomia e método</p>
              <div className="mt-6">
                <span className="font-heading text-4xl font-bold text-[#0f2d1a] sm:text-5xl">R$47</span>
                <span className="text-base text-[#1c1c1c]/60 sm:text-lg">/mês</span>
              </div>
              <ul className="mt-8 space-y-3">
                {basicFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm text-[#1c1c1c]/80">
                    <i className="fa-solid fa-check mt-0.5 text-green-600" />
                    {f}
                  </li>
                ))}
                <li className="flex items-start gap-3 text-sm text-[#1c1c1c]/40">
                  <i className="fa-solid fa-xmark mt-0.5" />
                  <span className="line-through">IARTHUR no WhatsApp</span>
                </li>
              </ul>
              <a
                href={basicPlanHref}
                target={user ? "_blank" : undefined}
                rel={user ? "noopener noreferrer" : undefined}
                className="mt-8 flex min-h-11 items-center justify-center rounded-lg border-2 border-[#0f2d1a] px-6 py-3.5 text-center text-sm font-semibold text-[#0f2d1a] transition-all hover:bg-[#0f2d1a] hover:text-white sm:min-h-12 sm:py-4 sm:text-base"
              >
                Assinar Básico
              </a>
            </div>

            {/* Plano VIP */}
            <div className="reveal-on-scroll relative flex w-full flex-col rounded-2xl border-2 border-[#c8a84b] bg-white p-6 shadow-xl sm:p-8 lg:max-w-[400px] lg:scale-105">
              <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-[#c8a84b] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0f2d1a]">
                Recomendado
              </span>
              <h3 className="font-heading text-xl font-bold text-[#0f2d1a] sm:text-2xl">Plano VIP</h3>
              <p className="mt-1 text-sm text-[#1c1c1c]/60">Condição especial para primeiros inscritos</p>
              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-heading text-4xl font-bold text-[#0f2d1a] sm:text-5xl">R$97</span>
                <span className="text-base text-[#1c1c1c]/60 sm:text-lg">/mês</span>
              </div>
              <p className="mt-1 text-sm text-[#1c1c1c]/50 line-through">R$197</p>
              <ul className="mt-8 space-y-3">
                {vipFeatures.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm font-medium text-[#1c1c1c]">
                    <i className="fa-solid fa-check mt-0.5 text-[#c8a84b]" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href={vipPlanHref}
                target={user ? "_blank" : undefined}
                rel={user ? "noopener noreferrer" : undefined}
                className="mt-8 flex min-h-11 items-center justify-center rounded-lg bg-gradient-to-r from-[#c8a84b] via-[#e6c547] to-[#c8a84b] px-6 py-3.5 text-center text-sm font-bold text-[#0f2d1a] shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl sm:min-h-12 sm:py-4 sm:text-base"
              >
                Assinar VIP — Melhor Valor
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section ref={faqRef} id="faq" className="bg-[#f8f6f0] py-12 md:py-20 lg:py-24">
        <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
          <div className="mb-8 text-center md:mb-12">
            <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">Transparência</span>
            <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
              Perguntas Frequentes
            </h2>
          </div>

          <div className="mx-auto max-w-3xl">
            <FaqAccordion items={faqItems} />
          </div>

          <div className="reveal-on-scroll mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            {[
              { icon: "fa-solid fa-file-invoice", label: "Boleto Mensal" },
              { icon: "fa-solid fa-calendar-check", label: "Mínimo 3 meses" },
              { icon: "fa-solid fa-bolt", label: "Acesso Imediato" },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-center gap-3 rounded-lg bg-white p-4 shadow-sm">
                <i className={`${item.icon} text-[#c8a84b]`} />
                <span className="text-sm font-medium text-[#1c1c1c]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section ref={ctaRef} className="relative overflow-hidden bg-[#0f2d1a] py-12 text-center text-white md:py-20 lg:py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(200,168,75,0.1)_0%,_transparent_70%)]" />
        <div className="container relative mx-auto max-w-[1200px] px-4 sm:px-5">
          <h2 className="reveal-on-scroll font-heading text-2xl font-bold sm:text-3xl md:text-4xl">
            Mesma jornada: método, rede e mercado
          </h2>
          <p className="reveal-on-scroll mx-auto mt-4 max-w-xl text-sm text-white/80 sm:text-base">
            Com ou sem IARTHUR no WhatsApp — a formação é a mesma. O VIP é para quem executa no
            campo e quer resposta mais rápida.
          </p>
          <div className="reveal-on-scroll mt-8 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:mx-auto sm:mt-10 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <a
              href={vipPlanHref}
              target={user ? "_blank" : undefined}
              rel={user ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-11 items-center justify-center rounded bg-gradient-to-r from-[#c8a84b] via-[#e6c547] to-[#c8a84b] px-6 py-3.5 text-sm font-bold text-[#0f2d1a] transition-all hover:-translate-y-0.5 hover:shadow-lg sm:min-h-12 sm:px-8 sm:py-4 sm:text-base"
            >
              Assinar VIP — R$97/mês
            </a>
            <a
              href={basicPlanHref}
              target={user ? "_blank" : undefined}
              rel={user ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-11 items-center justify-center rounded border border-white px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-white/10 sm:min-h-12 sm:px-8 sm:py-4 sm:text-base"
            >
              Assinar Básico — R$47/mês
            </a>
          </div>
          <p className="mt-6 text-sm text-white/60">
            🔒 Pagamento seguro • Cancele após 3 meses • Acesso imediato
          </p>
        </div>
      </section>

      {/* ===== REDES SOCIAIS ===== */}
      <LandingSocialLinks />
    </Layout>
  );
}
