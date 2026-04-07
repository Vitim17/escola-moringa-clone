import { useEffect, useRef } from "react";
import foundersImg from "@/assets/rhayanna-arthur.jpg";

const FOUNDERS_IMG = foundersImg;

export function LandingFounders() {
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
      id="quem-somos"
      className="bg-[#f8f6f0] py-12 md:py-20 lg:py-24"
    >
      <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
        <div className="mb-8 text-center md:mb-12">
          <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">
            Os Fundadores
          </span>
          <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
            A força por trás da Escola
          </h2>
          <p className="reveal-on-scroll mx-auto mt-4 max-w-2xl px-1 text-sm text-[#1c1c1c]/70 sm:text-base md:text-lg">
            Ciência, prática e paixão pelo campo. É assim que nasceu a maior referência nacional em
            moringa para o agronegócio.
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="reveal-on-scroll relative">
            <img
              src={FOUNDERS_IMG}
              alt="Arthur Henrique e Rhayana Aline - Agromoringa"
              className="w-full rounded-2xl object-cover shadow-lg"
              loading="lazy"
            />
            <div className="absolute bottom-3 right-3 rounded-xl bg-[#0f2d1a] px-4 py-2.5 text-white shadow-lg sm:bottom-6 sm:right-6 sm:px-6 sm:py-3">
              <span className="block font-heading text-xl font-bold text-[#c8a84b] sm:text-2xl">+500</span>
              <span className="text-xs text-white/80 sm:text-sm">Produtores Parceiros</span>
            </div>
          </div>

          <div className="space-y-8">
            <div className="reveal-on-scroll rounded-xl bg-white p-4 shadow-md transition-transform hover:-translate-y-1 hover:shadow-lg sm:p-6">
              <h3 className="font-heading text-lg font-bold text-[#0f2d1a] sm:text-xl">
                Arthur Henrique Begliomini
              </h3>
              <p className="mt-1 text-sm font-medium text-[#c8a84b]">
                Eng. Agrônomo · Mestre da Moringa
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#1c1c1c]/75">
                Especialista em Solos e Moringa <em>oleifera</em>, referência internacional na
                cultura. Criador do canal <strong>"Mestre da Moringa"</strong> no YouTube — a maior
                fonte técnica sobre moringa em língua portuguesa.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#0f2d1a]/5 px-3 py-1 text-xs font-medium text-[#0f2d1a]">
                  🌱 Solo & Cultivo
                </span>
                <span className="rounded-full bg-[#0f2d1a]/5 px-3 py-1 text-xs font-medium text-[#0f2d1a]">
                  🌍 Referência Internacional
                </span>
                <span className="rounded-full bg-[#0f2d1a]/5 px-3 py-1 text-xs font-medium text-[#0f2d1a]">
                  📹 Canal YouTube
                </span>
              </div>
            </div>

            <div className="reveal-on-scroll rounded-xl bg-white p-4 shadow-md transition-transform hover:-translate-y-1 hover:shadow-lg sm:p-6">
              <h3 className="font-heading text-lg font-bold text-[#0f2d1a] sm:text-xl">Rhayana Aline</h3>
              <p className="mt-1 text-sm font-medium text-[#c8a84b]">
                CEO Comercial · Produtora Rural
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#1c1c1c]/75">
                Psicóloga e empreendedora rural, Vice-Presidente da{" "}
                <strong>Associação Moringa do Brasil</strong>. Lidera as operações comerciais da
                Agromoringa com forte presença digital e visão estratégica do agronegócio.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#0f2d1a]/5 px-3 py-1 text-xs font-medium text-[#0f2d1a]">
                  🚀 CEO Operacional
                </span>
                <span className="rounded-full bg-[#0f2d1a]/5 px-3 py-1 text-xs font-medium text-[#0f2d1a]">
                  🌿 Assoc. Moringa Brasil
                </span>
                <span className="rounded-full bg-[#0f2d1a]/5 px-3 py-1 text-xs font-medium text-[#0f2d1a]">
                  📱 Presença Digital
                </span>
              </div>
            </div>

            <div className="reveal-on-scroll grid grid-cols-1 gap-3 min-[420px]:grid-cols-3 sm:gap-4">
              <div className="rounded-lg bg-[#0f2d1a] p-3 text-center sm:p-4">
                <span className="block font-heading text-lg font-bold text-[#c8a84b] sm:text-xl">+50ha</span>
                <span className="text-[11px] text-white/75 sm:text-xs">Área Cultivada</span>
              </div>
              <div className="rounded-lg bg-[#0f2d1a] p-3 text-center sm:p-4">
                <span className="block font-heading text-lg font-bold text-[#c8a84b] sm:text-xl">100%</span>
                <span className="text-[11px] text-white/75 sm:text-xs">Sementes Certificadas</span>
              </div>
              <div className="rounded-lg bg-[#0f2d1a] p-3 text-center sm:p-4">
                <span className="block font-heading text-lg font-bold text-[#c8a84b] sm:text-xl">+500</span>
                <span className="text-[11px] text-white/75 sm:text-xs">Produtores Ativos</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
