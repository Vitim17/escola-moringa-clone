import { useEffect, useRef } from "react";

const SOCIAL_LINKS = [
  {
    icon: "fa-brands fa-youtube",
    bgColor: "bg-red-600 hover:bg-red-700",
    label: "Inscreva-se no canal",
    name: "Mestre da Moringa",
    href: "https://www.youtube.com/@mestredamoringa",
  },
  {
    icon: "fa-brands fa-instagram",
    bgColor: "bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 hover:from-purple-700 hover:via-pink-600 hover:to-orange-500",
    label: "Siga no Instagram",
    name: "@agromoringa",
    href: "https://www.instagram.com/agromoringa",
  },
  {
    icon: "fa-solid fa-globe",
    bgColor: "bg-[#1a3d28] hover:bg-[#0f2d1a]",
    label: "Acesse o site oficial",
    name: "agromoringa.com",
    href: "https://www.agromoringa.com",
  },
  {
    icon: "fa-brands fa-whatsapp",
    bgColor: "bg-green-600 hover:bg-green-700",
    label: "Fale no WhatsApp",
    name: "(86) 98811-9251",
    href: "https://wa.me/5586988119251",
  },
];

export function LandingSocialLinks() {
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
    <section ref={sectionRef} className="border-t border-[#e5e5e5] bg-white py-16 md:py-20">
      <div className="container mx-auto max-w-[1200px] px-5">
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-[2px] text-[#c8a84b]">
            Siga e Acompanhe
          </span>
          <h2 className="reveal-on-scroll mt-4 font-heading text-3xl font-bold text-[#1c1c1c] sm:text-4xl">
            Estamos onde o agro acontece
          </h2>
          <p className="reveal-on-scroll mx-auto mt-4 max-w-2xl text-base text-[#1c1c1c]/70">
            Conteúdo técnico, bastidores do campo e atualizações do mercado da moringa — toda semana
            nas redes.
          </p>
        </div>

        <div className="mx-auto grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`reveal-on-scroll flex items-center gap-4 rounded-xl ${link.bgColor} p-5 text-white shadow-md transition-all hover:-translate-y-1 hover:shadow-lg`}
            >
              <i className={`${link.icon} text-2xl`} />
              <div>
                <span className="block text-xs text-white/80">{link.label}</span>
                <span className="block text-base font-bold">{link.name}</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
