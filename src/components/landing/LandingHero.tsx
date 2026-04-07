import { useEffect, useRef } from "react";
import heroBg from "@/assets/hero-moringa.jpg";
import { useAuth } from "@/hooks/useAuth";
import { caktoPlanUrl } from "@/lib/checkout";

const HERO_BG = heroBg;

export function LandingHero() {
  const { user } = useAuth();
  const vipPayUrl = caktoPlanUrl("vip", user?.email);
  const vipCtaHref = user ? vipPayUrl : "/auth?mode=signup";
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll(".reveal-on-scroll");
    if (!els) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("active")),
      { threshold: 0.1 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-dvh items-center overflow-hidden text-white"
    >
      <div
        className="absolute inset-0 -z-10 bg-[#0f2d1a] bg-cover bg-center bg-no-repeat md:bg-fixed"
        style={{
          backgroundImage: `linear-gradient(rgba(15,45,26,0.85), rgba(15,45,26,0.7)), url('${HERO_BG}')`,
        }}
        aria-hidden
      />

      <div className="container relative z-10 mx-auto max-w-[1200px] px-4 pt-20 pb-28 sm:px-5 sm:pt-24 sm:pb-32">
        <div className="mx-auto max-w-3xl text-center">
          <div className="reveal-on-scroll mb-4 inline-block max-w-[95vw] rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur-sm sm:mb-6 sm:px-5 sm:py-2 sm:text-sm">
            🌿 Plataforma Oficial do Mestre da Moringa
          </div>

          <h1 className="reveal-on-scroll font-heading text-[1.65rem] font-bold leading-[1.15] tracking-tight min-[400px]:text-[1.85rem] sm:text-4xl sm:leading-tight md:text-5xl lg:text-6xl">
            Produza Moringa com<br />
            <span className="bg-gradient-to-r from-[#c8a84b] via-[#e6c547] to-[#c8a84b] bg-clip-text text-transparent">
              Método, Rede e Mercado
            </span>
          </h1>

          <p className="reveal-on-scroll mx-auto mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:mt-6 sm:text-lg md:text-xl">
            A única assinatura que reúne formação técnica de campo, comunidade ativa de produtores e
            atualização mensal do mercado — num ecossistema que cresce junto com a sua lavoura.
          </p>

          <div className="reveal-on-scroll mt-8 flex w-full max-w-md flex-col items-stretch justify-center gap-3 sm:mx-auto sm:mt-10 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <a
              href={vipCtaHref}
              target={user ? "_blank" : undefined}
              rel={user ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-11 items-center justify-center rounded bg-gradient-to-r from-[#c8a84b] via-[#e6c547] to-[#c8a84b] px-6 py-3.5 text-sm font-semibold text-[#0f2d1a] transition-all hover:-translate-y-0.5 hover:shadow-lg sm:min-h-12 sm:px-8 sm:py-4 sm:text-base"
            >
              Assinar VIP — R$97/mês
            </a>
            <a
              href="#plans"
              className="inline-flex min-h-11 items-center justify-center rounded border border-white px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-white/10 sm:min-h-12 sm:px-8 sm:py-4 sm:text-base"
            >
              Conhecer os Planos
            </a>
          </div>

          <div className="reveal-on-scroll mt-6 flex flex-col items-center gap-2 text-xs text-white/90 sm:mt-8 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-5 sm:gap-y-1 sm:text-sm">
            <span>✅ Método Oficial do Arthur</span>
            <span>✅ Comunidade Ativa</span>
            <span>✅ Atualização Mensal</span>
            <span>✅ Acesso Imediato</span>
          </div>
        </div>
      </div>

      <a
        href="#proof"
        className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 animate-bounce text-xl text-white/60 transition-colors hover:text-white sm:bottom-8 sm:text-2xl"
      >
        <i className="fa-solid fa-chevron-down" />
      </a>
    </section>
  );
}
