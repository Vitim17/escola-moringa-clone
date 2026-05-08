import { Link } from "react-router-dom";
import { BrandMark } from "@/components/brand/BrandMark";

export function Footer() {
  return (
    <footer className="bg-brand-graphite text-white/70">
      <div className="container mx-auto max-w-[1200px] px-4 pb-8 pt-12 sm:px-5 md:pt-16 lg:pt-20">
        <div className="mb-10 grid grid-cols-1 gap-8 md:mb-16 md:grid-cols-4 md:gap-8">
          {/* Brand */}
          <div className="md:col-span-2 lg:col-span-1">
            <Link to="/" className="flex items-center gap-3">
              <BrandMark textClassName="[&_p]:text-white" subtitle="Serviços Digitais" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">
              Soluções digitais, sistemas, cloud, apps e plataformas de treinamento para empresas.
            </p>
            <div className="mt-5 flex gap-3">
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm text-white/70 transition-colors hover:bg-brand-cyan hover:text-brand-graphite"
                aria-label="YouTube"
              >
                <i className="fa-brands fa-youtube" />
              </a>
              <a
                href="https://www.instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm text-white/70 transition-colors hover:bg-brand-cyan hover:text-brand-graphite"
                aria-label="Instagram"
              >
                <i className="fa-brands fa-instagram" />
              </a>
              <a
                href="https://wa.me/5586988119251"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm text-white/70 transition-colors hover:bg-brand-cyan hover:text-brand-graphite"
                aria-label="WhatsApp"
              >
                <i className="fa-brands fa-whatsapp" />
              </a>
              <a
                href="https://vaservicosdigitais.com.br"
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm text-white/70 transition-colors hover:bg-brand-cyan hover:text-brand-graphite"
                aria-label="Site oficial"
              >
                <i className="fa-solid fa-globe" />
              </a>
            </div>
          </div>

          {/* Links Rápidos */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/90">
              Links Rápidos
            </h3>
            <nav className="flex flex-col gap-2.5">
              <a href="#about" className="text-sm transition-colors hover:text-white">
                Soluções
              </a>
              <a href="#for-whom" className="text-sm transition-colors hover:text-white">
                Para Quem
              </a>
              <a href="#plans" className="text-sm transition-colors hover:text-white">
                Plataforma
              </a>
            </nav>
          </div>

          {/* Contato */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/90">
              Contato
            </h3>
            <div className="flex flex-col gap-2.5 text-sm">
              <a
                href="mailto:contato@vaservicosdigitais.com.br"
                className="transition-colors hover:text-white"
              >
                contato@vaservicosdigitais.com.br
              </a>
              <a href="tel:+5586988119251" className="transition-colors hover:text-white">
                (86) 98811-9251
              </a>
            </div>
          </div>

          {/* Legal */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white/90">
              Legal
            </h3>
            <p className="text-xs leading-relaxed text-white/50">
              V.A Serviços Digitais
              <br />
              CNPJ: 30.395.931/0001-05
              <br />
              Rua 12, n° 0 — Quadra 21, Lote 22
              <br />
              Parque Vila Verde — Formosa/GO
              <br />
              CEP: 73808-310
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 pt-8 text-center">
          <p className="text-xs text-white/45">
            © {new Date().getFullYear()} V.A Serviços Digitais. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
