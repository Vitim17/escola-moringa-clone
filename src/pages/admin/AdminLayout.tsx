import { useEffect, useState } from "react";
import { useNavigate, Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import {
  PanelsTopLeft,
  UsersRound,
  GraduationCap,
  LogOut,
  Menu,
  X,
  ChevronRight,
  BadgeCheck,
  MessagesSquare,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { BrandMark } from "@/components/brand/BrandMark";
import { IconBadge } from "@/components/ds";
import { PageTransition } from "@/components/motion/PageTransition";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

const menuItems = [
  { icon: PanelsTopLeft, label: "Dashboard", path: "/admin" },
  { icon: GraduationCap, label: "Cursos", path: "/admin/cursos" },
  { icon: UsersRound, label: "Usuários", path: "/admin/usuarios" },
  { icon: BadgeCheck, label: "Solicitações de tutor", path: "/admin/tutores" },
  { icon: MessagesSquare, label: "Comunidade", path: "/admin/comunidade" },
];

export default function AdminLayout() {
  const { user, isAdmin, loading: authLoading, signOut, isProfileActive } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  useBodyScrollLock(sidebarOpen);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate("/login");
      } else if (!isProfileActive) {
        navigate("/login");
      } else if (!isAdmin) {
        navigate("/escola");
      }
    }
  }, [user, isAdmin, authLoading, navigate, isProfileActive]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin || !isProfileActive) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex premium-noise">
      {/* Sidebar */}
      <aside
        className={`sidebar-glass fixed inset-y-0 left-0 z-50 max-w-[min(100vw-2rem,16rem)] w-64 transform overflow-hidden pt-[env(safe-area-inset-top)] transition-transform duration-300 lg:relative lg:max-w-none lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative z-10 flex h-full flex-col">
          {/* Logo */}
          <div className="p-6 border-b border-white/10">
            <Link to="/" className="flex items-center gap-3">
              <BrandMark
                subtitle="Admin Console"
                textClassName="[&_p:first-child]:text-sidebar-foreground [&_p:last-child]:text-sidebar-primary"
              />
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {menuItems.map((item) => {
              const isActive = item.path === "/admin"
                ? location.pathname === "/admin"
                : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 focus-ring ${
                    isActive
                      ? "bg-gradient-accent text-white shadow-lg shadow-cyan-500/20 ring-1 ring-white/18"
                      : "text-white/72 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <IconBadge icon={item.icon} active={isActive} variant="navy" size="sm" />
                  {item.label}
                  {isActive && <ChevronRight className="h-4 w-4 ml-auto text-white/85" />}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-white/10">
            <Button
              variant="ghost"
              className="w-full justify-start text-white/78 hover:bg-white/10 hover:text-white"
              onClick={handleSignOut}
            >
              <LogOut className="h-5 w-5 mr-3" />
              Sair
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-40 touch-none bg-black/55 backdrop-blur-[6px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:gap-4 sm:px-6 sm:py-4 bg-white/85 backdrop-blur-xl border-b border-brand-blue/10 shadow-sm">
          <button
            className="lg:hidden p-2 hover:bg-accent rounded-lg min-w-[44px] min-h-[44px] flex items-center justify-center"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Fechar menu" : "Abrir menu"}
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
          <h1 className="font-heading font-bold text-base sm:text-lg text-foreground truncate">
            Painel Administrativo
          </h1>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:p-6">
          <PageTransition key={location.pathname} className="page-stagger">
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
