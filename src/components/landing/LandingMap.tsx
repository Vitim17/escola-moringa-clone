import { useEffect, useRef } from "react";
import mapImg from "@/assets/mapa-brasil.jpg";

const MAP_IMG = mapImg;

export function LandingMap() {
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
    <section ref={sectionRef} className="bg-[#0f2d1a] py-12 text-white md:py-20 lg:py-24">
      <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
        <div className="mb-8 text-center md:mb-12">
          <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">
            Alcance Nacional
          </span>
          <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold sm:text-3xl md:text-4xl">
            Clientes em todo o Brasil
          </h2>
          <p className="reveal-on-scroll mx-auto mt-4 max-w-2xl px-1 text-sm text-white/75 sm:text-base md:text-lg">
            De Norte a Sul, produtores, técnicos e investidores já aplicam o método Agromoringa em
            suas propriedades.
          </p>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="reveal-on-scroll">
            <img
              src={MAP_IMG}
              alt="Mapa de clientes Agromoringa no Brasil"
              className="mx-auto w-full max-w-md rounded-2xl"
              loading="lazy"
            />
          </div>

          <div className="reveal-on-scroll space-y-8">
            <p className="text-sm leading-relaxed text-white/85 sm:text-base">
              Nossa base de clientes está distribuída em{" "}
              <strong className="text-white">todos os estados brasileiros</strong>, com maior
              concentração nas regiões Centro-Oeste, Nordeste, Sudeste e Sul — onde a moringa
              encontra as condições ideais para se tornar negócio.
            </p>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { value: "27", label: "Estados atendidos" },
                { value: "+500", label: "Produtores ativos" },
                { value: "+50ha", label: "Área cultivada" },
                { value: "Int'l", label: "Presença internacional" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <span className="block font-heading text-2xl font-bold text-[#c8a84b]">
                    {stat.value}
                  </span>
                  <span className="text-xs text-white/65">{stat.label}</span>
                </div>
              ))}
            </div>

            <blockquote className="border-l-2 border-[#c8a84b]/50 pl-4 text-sm italic text-white/70">
              "Parnaíba-PI → Brasil inteiro → mundo. A moringa que nasce no campo do Arthur chega
              como conhecimento a cada produtor que se forma aqui."
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}
