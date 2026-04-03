import { Link } from "react-router-dom";
import { Mail, Phone } from "lucide-react";
import logoImg from "@/assets/Icone_da_empresa-removebg-preview.png";

export function Footer() {
  return (
    <footer className="relative border-t border-sidebar-border/80 bg-sidebar text-sidebar-foreground">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/35 to-transparent"
        aria-hidden
      />
      <div className="container py-14 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <img
                src={logoImg}
                alt="Escola do Mestre da Moringa"
                className="h-14 w-auto"
              />
              <div className="flex flex-col">
                <span className="font-heading text-lg font-bold">
                  ESCOLA MORINGA
                </span>
                <span className="text-xs text-sidebar-foreground/50">
                  Plataforma do Mestre da Moringa
                </span>
              </div>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-sidebar-foreground/65">
              A plataforma oficial para quem quer aprender, produzir e crescer com a moringa de
              verdade — formação, comunidade, suporte e oportunidades em um ecossistema contínuo.
            </p>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-sidebar-foreground/90">
              Links rápidos
            </h3>
            <nav className="flex flex-col gap-2.5">
              <Link
                to="/"
                className="text-sm text-sidebar-foreground/65 transition-colors hover:text-sidebar-foreground"
              >
                Início
              </Link>
              <Link
                to="/#planos"
                className="text-sm text-sidebar-foreground/65 transition-colors hover:text-sidebar-foreground"
              >
                Planos
              </Link>
              <Link
                to="/auth"
                className="text-sm text-sidebar-foreground/65 transition-colors hover:text-sidebar-foreground"
              >
                Entrar
              </Link>
              <Link
                to="/auth?mode=signup"
                className="text-sm font-medium text-amber-200/90 transition-colors hover:text-amber-100"
              >
                Assinar agora
              </Link>
            </nav>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-sidebar-foreground/90">
              Contato
            </h3>
            <div className="flex flex-col gap-3">
              <a
                href="mailto:moringacarebr@gmail.com"
                className="flex items-center gap-2 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
              >
                <Mail className="h-4 w-4 flex-shrink-0" />
                moringacarebr@gmail.com
              </a>
              <a
                href="tel:+558698119251"
                className="flex items-center gap-2 text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors"
              >
                <Phone className="h-4 w-4 flex-shrink-0" />
                (86) 98811-9251 — Comercial
              </a>
              <p className="text-xs text-sidebar-foreground/50 leading-relaxed pt-1">
                Begliomini Agronegocios LTDA<br />
                CNPJ: 30.395.931/0001-05<br />
                Rua 12, n° 0 — Quadra 21, Lote 22<br />
                Parque Vila Verde — Formosa/GO<br />
                CEP: 73808-310
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-sidebar-border/80 pt-8 text-center">
          <p className="text-xs text-sidebar-foreground/45 sm:text-sm">
            © {new Date().getFullYear()} Escola do Mestre da Moringa. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
