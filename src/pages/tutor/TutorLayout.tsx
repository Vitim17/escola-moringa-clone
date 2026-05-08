import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { BrandMark } from "@/components/brand/BrandMark";
import { IconBadge } from "@/components/ds";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { BookOpenCheck, Home, LogOut, Menu, Upload, UserCircle2, Video, X } from "lucide-react";

const menu = [
  { label: "Dashboard", path: "/tutor", icon: Home },
  { label: "Meus cursos", path: "/tutor/cursos", icon: BookOpenCheck },
  { label: "Aulas", path: "/tutor/aula/nova", icon: Video },
  { label: "Upload", path: "/tutor/upload", icon: Upload },
  { label: "Perfil", path: "/tutor/perfil", icon: UserCircle2 },
];

export default function TutorLayout() {
  const location = useLocation();
  const { signOut } = useAuth();
  const [open, setOpen] = useState(false);
  useBodyScrollLock(open);

  return (
    <div className="flex min-h-dvh flex-col bg-background premium-noise lg:flex-row">
      <aside
        className={`sidebar-glass fixed inset-y-0 left-0 z-50 max-w-[min(100vw-2rem,18rem)] w-72 shrink-0 transform overflow-y-auto pt-[env(safe-area-inset-top)] transition-transform duration-300 lg:relative lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col p-4">
          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
            <BrandMark subtitle="Tutor Console" textClassName="[&_p:first-child]:text-sidebar-foreground [&_p:last-child]:text-sidebar-primary" />
            <button
              type="button"
              aria-label="Fechar menu"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-white/85 hover:bg-white/10 lg:hidden"
              onClick={() => setOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <nav className="flex flex-1 flex-col space-y-1 pt-4">
            {menu.map((item) => {
              const active =
                item.path === "/tutor" ? location.pathname === "/tutor" : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition min-h-[44px] ${
                    active ? "bg-gradient-accent text-white" : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  <IconBadge icon={item.icon} size="sm" active={active} variant="navy" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <Button
            variant="ghost"
            className="mt-auto justify-start text-white/80 hover:bg-white/10 hover:text-white min-h-[44px]"
            onClick={() => void signOut()}
          >
            <LogOut className="mr-2 h-5 w-5" />
            Sair
          </Button>
        </div>
      </aside>

      {open && (
        <div
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-40 touch-none bg-black/55 backdrop-blur-[6px] lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-white/85 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
          <button
            type="button"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border bg-background hover:bg-muted lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <h1 className="font-heading min-w-0 truncate text-base font-bold md:text-lg">Área do Tutor</h1>
        </header>
        <main className="flex-1 overflow-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
