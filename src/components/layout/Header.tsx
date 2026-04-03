import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import { useState } from "react";
import logoImg from "@/assets/Icone_da_empresa_preto-removebg-preview.png";

const landingNavClass =
  "rounded-md px-3 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function Header() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-14 min-h-[3.5rem] items-center justify-between gap-2 sm:h-[3.65rem]">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:gap-3"
        >
          <img src={logoImg} alt="Escola Moringa" className="h-9 w-auto shrink-0 sm:h-10" />
          <span className="truncate font-heading text-base font-semibold tracking-tight text-foreground sm:text-lg">
            Escola Moringa
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {user ? (
            <>
              <Link to="/dashboard" className={landingNavClass}>
                Minha área
              </Link>
              {isAdmin && (
                <Link to="/admin" className={`${landingNavClass} inline-flex items-center gap-1.5`}>
                  <LayoutDashboard className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
                  Admin
                </Link>
              )}
              <Button variant="ghost" size="sm" className="text-foreground/75" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" aria-hidden />
                Sair
              </Button>
            </>
          ) : (
            <>
              <Link to="/#como-funciona" className={landingNavClass}>
                Como funciona
              </Link>
              <Link to="/#depoimentos" className={landingNavClass}>
                Depoimentos
              </Link>
              <Link to="/#planos" className={landingNavClass}>
                Planos
              </Link>
              <Button asChild variant="outline" size="sm" className="ml-1 border-border/80">
                <Link to="/auth">Área do aluno</Link>
              </Button>
              <Button asChild variant="hero" size="sm" className="ml-1 shadow-sm">
                <Link to="/#planos">Quero assinar</Link>
              </Button>
            </>
          )}
        </nav>

        <button
          type="button"
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-foreground hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:hidden"
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileMenuOpen ? (
        <div className="border-t border-border/60 bg-background/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Minha área
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <LayoutDashboard className="h-4 w-4" aria-hidden />
                    Admin
                  </Link>
                )}
                <Button variant="ghost" size="sm" className="justify-start" onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" aria-hidden />
                  Sair
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/#como-funciona"
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Como funciona
                </Link>
                <Link
                  to="/#depoimentos"
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Depoimentos
                </Link>
                <Link
                  to="/#planos"
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Planos
                </Link>
                <Button asChild variant="outline" className="mt-2 w-full">
                  <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                    Área do aluno
                  </Link>
                </Button>
                <Button asChild variant="hero" className="mt-2 w-full">
                  <Link to="/#planos" onClick={() => setMobileMenuOpen(false)}>
                    Quero assinar
                  </Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
