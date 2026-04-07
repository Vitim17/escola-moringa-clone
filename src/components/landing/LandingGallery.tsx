import { useEffect, useRef } from "react";
import imgDiaCampo from "@/assets/dia-de-campo.jpg";
import imgPesquisaIndia from "@/assets/pesquisa-india-2022.jpg";
import imgArtur from "@/assets/artur-lavoura.jpg";
import imgPalestra from "@/assets/palestra-tecnica.jpg";
import imgSilagem from "@/assets/silagem-moringa.jpg";
import imgPlantacao from "@/assets/plantacao-agromoringa.jpg";

const GALLERY_ITEMS = [
  {
    src: imgDiaCampo,
    caption: "Evento com produtores parceiros",
  },
  {
    src: imgPesquisaIndia,
    caption: "International Moringa Fair 2022",
  },
  {
    src: imgArtur,
    caption: "Arthur na lavoura Agromoringa",
  },
  {
    src: imgPalestra,
    caption: "Palestra técnica nacional",
  },
  {
    src: imgDiaCampo,
    caption: "Dia de campo com produtores",
  },
  {
    src: imgSilagem,
    caption: "Silagem de Moringa Agromoringa",
  },
  {
    src: imgPesquisaIndia,
    caption: "Pesquisa moringa India 2022",
  },
  {
    src: imgPlantacao,
    caption: "Plantação Agromoringa — PI",
  },
];

export function LandingGallery() {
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
    <section ref={sectionRef} className="bg-[#f8f6f0] py-12 md:py-20 lg:py-24">
      <div className="container mx-auto max-w-[1200px] px-4 sm:px-5">
        <div className="mb-8 text-center md:mb-12">
          <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">
            Formação Viva
          </span>
          <h2 className="reveal-on-scroll mt-4 font-heading text-2xl font-bold text-[#1c1c1c] sm:text-3xl md:text-4xl">
            Da lavoura ao palco internacional
          </h2>
          <p className="reveal-on-scroll mx-auto mt-4 max-w-2xl px-1 text-sm text-[#1c1c1c]/70 sm:text-base md:text-lg">
            Arthur e a equipe Agromoringa levam o método para o campo, para conferências nacionais e
            ao circuito internacional da moringa.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-4 md:gap-5">
          {GALLERY_ITEMS.map((item) => (
            <div
              key={item.caption}
              className="reveal-on-scroll group relative overflow-hidden rounded-xl shadow-md"
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={item.src}
                  alt={item.caption}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 pt-8">
                <p className="text-xs font-medium text-white sm:text-sm">{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
