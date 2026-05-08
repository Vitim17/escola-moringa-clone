import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { BrandMark } from "@/components/brand/BrandMark";

const landingNavClass =
  "rounded-md px-3 py-2 text-sm font-medium text-foreground/70 transition-colors hover:bg-muted/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function Header() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isLanding = location.pathname === "/";

  useEffect(() => {
    if (!isLanding) return;
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isLanding]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (isLanding) {
    return (
      <header
        className={`fixed left-0 top-0 z-50 w-full transition-all duration-400 ${
          scrolled
            ? "bg-brand-navy/95 py-3 shadow-md backdrop-blur-md"
            : "bg-transparent py-5"
        }`}
      >
        <div className="container mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-4 sm:px-5">
          <Link to="/" className="flex min-w-0 items-center gap-2 text-white no-underline">
            <BrandMark textClassName="[&_p]:text-white" subtitle="Corporate Learning" />
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <a
              href="#about"
              className="relative text-sm font-medium text-white/85 transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-brand-cyan after:transition-all hover:text-white hover:after:w-full"
            >
              O que é
            </a>
            <a
              href="#for-whom"
              className="relative text-sm font-medium text-white/85 transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-brand-cyan after:transition-all hover:text-white hover:after:w-full"
            >
              Para quem
            </a>
            <a
              href="#plans"
              className="relative text-sm font-medium text-white/85 transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-brand-cyan after:transition-all hover:text-white hover:after:w-full"
            >
              Planos
            </a>
            <a
              href="#faq"
              className="relative text-sm font-medium text-white/85 transition-colors after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-brand-cyan after:transition-all hover:text-white hover:after:w-full"
            >
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link
                  to="/escola"
                  className="hidden text-sm font-medium text-white/85 transition-colors hover:text-white sm:inline-flex"
                >
                  Minha área
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="hidden rounded border border-white/40 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10 sm:inline-flex"
                >
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden text-sm font-medium text-white/85 transition-colors hover:text-white sm:inline-flex"
                >
                  Entrar
                </Link>
                <a
                  href="#plans"
                  className="hidden rounded bg-gradient-accent px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:shadow-md sm:inline-flex"
                >
                  Assinar Agora
                </a>
              </>
            )}
            <button
              type="button"
              className="text-2xl text-white md:hidden"
              aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-brand-navy/95 px-5 py-4 backdrop-blur-md md:hidden">
            <nav className="flex flex-col gap-3">
              <a
                href="#about"
                className="rounded px-3 py-2 text-sm text-white/85 hover:bg-white/10"
                onClick={() => setMobileMenuOpen(false)}
              >
                O que é
              </a>
              <a
                href="#for-whom"
                className="rounded px-3 py-2 text-sm text-white/85 hover:bg-white/10"
                onClick={() => setMobileMenuOpen(false)}
              >
                Para quem
              </a>
              <a
                href="#plans"
                className="rounded px-3 py-2 text-sm text-white/85 hover:bg-white/10"
                onClick={() => setMobileMenuOpen(false)}
              >
                Planos
              </a>
              <a
                href="#faq"
                className="rounded px-3 py-2 text-sm text-white/85 hover:bg-white/10"
                onClick={() => setMobileMenuOpen(false)}
              >
                FAQ
              </a>
              {user ? (
                <>
                  <Link
                    to="/escola"
                    className="mt-2 rounded border border-white/30 px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Minha área
                  </Link>
                  <button
                    type="button"
                    className="mt-2 rounded border border-white/30 px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await handleSignOut();
                    }}
                  >
                    Sair
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="mt-2 rounded border border-white/30 px-5 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Entrar
                  </Link>
                  <a
                    href="#plans"
                    className="mt-2 rounded bg-gradient-accent px-5 py-2.5 text-center text-sm font-semibold text-white"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Assinar Agora
                  </a>
                </>
              )}
            </nav>
          </div>
        )}
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
      <div className="container flex h-14 min-h-[3.5rem] items-center justify-between gap-2 sm:h-[3.65rem]">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:gap-3"
        >
          <BrandMark subtitle="Corporate Learning" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Principal">
          {user ? (
            <>
              <Link to="/escola" className={landingNavClass}>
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
              <Link to="/" className={landingNavClass}>
                Início
              </Link>
              <Button asChild variant="outline" size="sm" className="ml-1 border-border/80">
                <Link to="/login">Portal corporativo</Link>
              </Button>
              <Button asChild variant="hero" size="sm" className="ml-1 shadow-sm">
                <Link to="/#plans">Quero assinar</Link>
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

      {mobileMenuOpen && (
        <div className="border-t border-border/60 bg-background/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {user ? (
              <>
                <Link
                  to="/escola"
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
                  to="/"
                  className="rounded-lg px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Início
                </Link>
                <Button asChild variant="outline" className="mt-2 w-full">
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    Portal corporativo
                  </Link>
                </Button>
                <Button asChild variant="hero" className="mt-2 w-full">
                  <Link to="/#plans" onClick={() => setMobileMenuOpen(false)}>
                    Quero assinar
                  </Link>
                </Button>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
