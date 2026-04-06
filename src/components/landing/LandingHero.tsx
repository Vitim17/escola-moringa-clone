import { useEffect, useRef } from "react";
import heroBg from "@/assets/hero-moringa.jpg";

const HERO_BG = heroBg;

type LandingHeroProps = {
  ctaLink: string;
};

export function LandingHero({ ctaLink }: LandingHeroProps) {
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
      className="relative flex min-h-[700px] items-center overflow-hidden text-white"
      style={{
        height: "100vh",
        backgroundImage: `linear-gradient(rgba(15,45,26,0.85), rgba(15,45,26,0.7)), url('${HERO_BG}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
        backgroundColor: "#0f2d1a",
      }}
    >
      <div className="container relative z-10 mx-auto max-w-[1200px] px-5">
        <div className="mx-auto max-w-3xl text-center">
          <div className="reveal-on-scroll mb-6 inline-block rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium backdrop-blur-sm">
            🌿 Plataforma Oficial do Mestre da Moringa
          </div>

          <h1 className="reveal-on-scroll font-heading text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl">
            Produza Moringa com<br />
            <span className="bg-gradient-to-r from-[#c8a84b] via-[#e6c547] to-[#c8a84b] bg-clip-text text-transparent">
              Método, Rede e Mercado
            </span>
          </h1>

          <p className="reveal-on-scroll mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
            A única assinatura que reúne formação técnica de campo, comunidade ativa de produtores e
            atualização mensal do mercado — num ecossistema que cresce junto com a sua lavoura.
          </p>

          <div className="reveal-on-scroll mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href="#plans"
              className="inline-flex items-center justify-center rounded bg-gradient-to-r from-[#c8a84b] via-[#e6c547] to-[#c8a84b] px-8 py-4 text-base font-semibold text-[#0f2d1a] transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              Assinar VIP — R$97/mês
            </a>
            <a
              href="#about"
              className="inline-flex items-center justify-center rounded border border-white px-8 py-4 text-base font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-white/10"
            >
              Conhecer os Planos
            </a>
          </div>

          <div className="reveal-on-scroll mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/90">
            <span>✅ Método Oficial do Arthur</span>
            <span>✅ Comunidade Ativa</span>
            <span>✅ Atualização Mensal</span>
            <span>✅ Acesso Imediato</span>
          </div>
        </div>
      </div>

      <a
        href="#proof"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-2xl text-white/60 transition-colors hover:text-white"
      >
        <i className="fa-solid fa-chevron-down" />
      </a>
    </section>
  );
}
