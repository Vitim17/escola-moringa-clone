import { useEffect, useState } from "react";
import { useNavigate, Link, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LayoutDashboard,
  Presentation,
  Gauge,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  House,
  MessagesSquare,
  User,
  IdCard,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { BrandMark } from "@/components/brand/BrandMark";
import { IconBadge } from "@/components/ds";
import { PageTransition } from "@/components/motion/PageTransition";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

const menuItems = [
  { icon: House, label: "Início", path: "/escola" },
  { icon: Presentation, label: "Treinamentos", path: "/escola/cursos" },
  { icon: Gauge, label: "Meu Progresso", path: "/escola/progresso" },
  { icon: IdCard, label: "Conta Corporativa", path: "/escola/perfil" },
  { icon: MessagesSquare, label: "Comunidade", path: "/escola/comunidade" },
];

export type SubscriptionPlan = "basic" | "vip" | null;

export interface StudentOutletContext {
  activePlan: SubscriptionPlan;
  planLoading: boolean;
}

export function useStudentContext() {
  return useOutletContext<StudentOutletContext>();
}

interface UserStats {
  completedLessons: number;
  totalLessons: number;
  enrolledCourses: number;
  progressPercentage: number;
}

export default function StudentLayout() {
  const { user, loading: authLoading, signOut, isAdmin, isProfileActive } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isCommunityPage =
    location.pathname === "/escola/comunidade" || location.pathname.startsWith("/escola/comunidade/");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("sidebar-collapsed") === "true";
    } catch {
      return false;
    }
  });
  useBodyScrollLock(!isCommunityPage && sidebarOpen);

  /** No telefone o drawer deve sempre mostrar rótulos; “colapsado” vale só em lg+. */
  const [isDesktopLg, setIsDesktopLg] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const apply = () => setIsDesktopLg(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  const collapsedDesktop = sidebarCollapsed && isDesktopLg;

  const [userStats, setUserStats] = useState<UserStats>({
    completedLessons: 0,
    totalLessons: 0,
    enrolledCourses: 0,
    progressPercentage: 0,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
    if (!authLoading && user && !isProfileActive) {
      navigate("/login");
    }
  }, [user, authLoading, navigate, isProfileActive]);

  // Registrar dia de login (1x por dia - conta o dia, não cada login)
  useEffect(() => {
    if (!user) return;
    const today = new Date();
    const localDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    supabase.from("user_login_days").upsert(
      { user_id: user.id, login_date: localDate },
      { onConflict: "user_id,login_date" }
    );
  }, [user]);

  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user) return;

      try {
        const { data: activeCourses } = await supabase.from("courses").select("id").eq("is_active", true);
        const enrolledCourseIds = (activeCourses ?? []).map((c) => c.id);

        if (enrolledCourseIds.length === 0) {
          setUserStats({
            completedLessons: 0,
            totalLessons: 0,
            enrolledCourses: 0,
            progressPercentage: 0,
          });
          return;
        }

        const { data: modules } = await supabase
          .from("modules")
          .select("id")
          .in("course_id", enrolledCourseIds)
          .eq("is_active", true);
        const moduleIds = (modules ?? []).map((m) => m.id);

        const { data: lessons } = await supabase
          .from("lessons")
          .select("id")
          .in("module_id", moduleIds.length ? moduleIds : ["00000000-0000-0000-0000-000000000000"])
          .eq("is_active", true);
        const lessonIds = (lessons ?? []).map((l) => l.id);

        const { data: lessonProgress } = await supabase
          .from("lesson_progress")
          .select("lesson_id, completed")
          .eq("user_id", user.id)
          .in("lesson_id", lessonIds.length ? lessonIds : ["00000000-0000-0000-0000-000000000000"]);

        const completedLessons = (lessonProgress ?? []).filter((p) => p.completed).length;
        const totalLessons = lessonIds.length;
        const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

        setUserStats({
          completedLessons,
          totalLessons,
          enrolledCourses: enrolledCourseIds.length,
          progressPercentage: Math.min(progress, 100),
        });
      } catch (error) {
        console.error("Error fetching user stats:", error);
      }
    };

    fetchUserStats();
  }, [user]);

  const toggleSidebarCollapsed = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sidebar-collapsed", String(next));
      } catch {
        /* ignore — storage pode estar indisponível */
      }
      return next;
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user || !isProfileActive) {
    return null;
  }

  const userName = user?.user_metadata?.full_name || "Colaborador";
  const userInitials = userName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="min-h-screen bg-background flex premium-noise premium-noise--barely">
      {/* Sidebar - oculta na Comunidade para evitar duas sidebars */}
      {!isCommunityPage && (
      <aside
        role="navigation"
        aria-label="Menu principal do colaborador"
        className={`sidebar-glass fixed inset-y-0 left-0 z-50 w-[min(92vw,22rem)] transform overflow-hidden pt-[env(safe-area-inset-top)] transition-[transform,width] duration-300 ease-in-out max-lg:shadow-2xl lg:relative lg:max-w-none lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsedDesktop ? "lg:w-20" : "lg:w-72"}`}
      >
        <div className="relative z-10 flex h-full w-full flex-col">
          {/* Logo + botão retrair */}
          <div
            className={`flex items-center gap-2 border-b border-white/[0.08] ${collapsedDesktop ? "flex-col p-3 lg:flex-col" : "p-4 justify-between"}`}
          >
            <Link
              to="/escola"
              className={`group min-w-0 focus-ring rounded-xl ${collapsedDesktop ? "flex justify-center lg:flex" : "flex-1"}`}
              onClick={() => setSidebarOpen(false)}
            >
              <BrandMark
                collapsed={collapsedDesktop}
                subtitle="Portal Corporativo"
                textClassName="[&_p:first-child]:text-sidebar-foreground [&_p:last-child]:text-sidebar-primary"
              />
            </Link>
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-label={collapsedDesktop ? "Expandir menu" : "Retrair menu"}
              className={`hidden shrink-0 rounded-xl text-white/75 transition-colors hover:bg-white/10 focus-ring lg:flex ${
                collapsedDesktop ? "h-9 w-9 items-center justify-center" : "p-2"
              }`}
            >
              {collapsedDesktop ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </button>
            <button
              type="button"
              className="ml-auto flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-white/85 hover:bg-white/10 lg:hidden"
              aria-label="Fechar menu"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className={`flex-1 space-y-1 overflow-y-auto pt-4 ${collapsedDesktop ? "px-2 py-3" : "p-4"}`}>
            {!collapsedDesktop && (
              <p className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-white/50">Menu Principal</p>
            )}
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path || 
                (item.path !== "/escola" && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  title={collapsedDesktop ? item.label : undefined}
                  className={`group relative flex items-center rounded-xl text-sm font-semibold transition-all duration-200 focus-ring ${
                    collapsedDesktop
                      ? "h-12 min-h-[44px] w-full min-w-0 justify-center lg:justify-center"
                      : "min-h-[48px] gap-3 px-3 py-3 max-lg:py-3"
                  } ${
                    isActive
                      ? "bg-gradient-primary text-white shadow-md shadow-black/25 ring-1 ring-white/12"
                      : "text-white/70 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <IconBadge
                    icon={item.icon}
                    active={isActive}
                    variant="navy"
                    size="sm"
                    className={`shrink-0 ${collapsedDesktop ? "h-9 w-9" : ""}`}
                  />
                  {!collapsedDesktop && (
                    <>
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {isActive && <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-white/85" />}
                    </>
                  )}
                </Link>
              );
            })}

            {/* Admin Link (if admin) */}
            {isAdmin && (
              <>
                <div className="my-4 border-t border-white/[0.08]" />
                {!collapsedDesktop && (
                  <p className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-white/50">Administração</p>
                )}
                <Link
                  to="/admin"
                  onClick={() => setSidebarOpen(false)}
                  title={collapsedDesktop ? "Painel Admin" : undefined}
                  className={`flex items-center rounded-xl text-sm font-semibold text-white/72 transition-all duration-200 hover:bg-white/[0.07] hover:text-white focus-ring ${
                    collapsedDesktop
                      ? "h-12 min-h-[44px] w-full min-w-0 justify-center"
                      : "min-h-[48px] gap-3 px-3 py-3"
                  }`}
                >
                  <IconBadge icon={LayoutDashboard} variant="navy" size="sm" />
                  {!collapsedDesktop && <span className="truncate">Painel Admin</span>}
                </Link>
              </>
            )}
          </nav>

          {/* Quick Stats - escondido quando retraído */}
          {!collapsedDesktop && (
            <div className="mx-4 mb-4 rounded-xl border border-white/[0.1] bg-white/[0.06] px-4 py-3 shadow-inner shadow-black/20 backdrop-blur-md max-lg:border-white/12">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center">
                  <div className="text-lg font-bold text-white/95">
                    {userStats.completedLessons}
                    <span className="text-white/40 font-normal">/{userStats.totalLessons}</span>
                  </div>
                  <div className="text-[11px] font-medium uppercase tracking-wide text-white/48">Aulas concluídas</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-white/95">
                    {userStats.enrolledCourses}
                    <span className="text-white/40 font-normal"> cursos</span>
                  </div>
                  <div className="text-[11px] font-medium uppercase tracking-wide text-white/48">Matrículas ativas</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
      )}

      {/* Overlay */}
      {!isCommunityPage && sidebarOpen && (
        <div
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-40 touch-none bg-black/55 backdrop-blur-[6px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar premium */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[color:var(--card-border)] bg-[color:var(--surface)]/92 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 shadow-sm backdrop-blur-xl supports-[backdrop-filter]:bg-[color:var(--surface)]/80 md:gap-4 md:px-6">
          <div className="flex flex-1 items-center gap-3 min-w-0">
            {isCommunityPage ? (
              <>
                {location.pathname !== "/escola/comunidade" ? (
                  <Link
                    to="/escola/comunidade"
                    className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-ring"
                  >
                    <ChevronRight className="h-5 w-5 rotate-180" aria-hidden />
                    Canais
                  </Link>
                ) : (
                  <Link
                    to="/escola"
                    className="flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl px-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground focus-ring"
                  >
                    <ChevronRight className="h-5 w-5 rotate-180" aria-hidden />
                    Início
                  </Link>
                )}
                <div className="min-w-0">
                  <h1 className="font-heading truncate text-base font-bold text-foreground md:text-lg">Comunidade</h1>
                  <p className="truncate text-xs text-muted-foreground">Canais e conversas</p>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  aria-label={sidebarOpen ? "Fechar menu" : "Abrir menu"}
                  className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl p-2 transition-colors hover:bg-accent focus-ring lg:hidden"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                  {sidebarOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
                <div className="min-w-0">
                  <h1 className="font-heading truncate text-base font-bold text-foreground md:text-lg">
                    {menuItems.find(item =>
                      location.pathname === item.path ||
                      (item.path !== "/escola" && location.pathname.startsWith(item.path))
                    )?.label || "V.A Academy"}
                  </h1>
                  <p className="hidden text-xs text-muted-foreground sm:block">
                    Treinamentos e conteúdos liberados para {userName.split(" ")[0]}
                  </p>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex min-h-[44px] items-center gap-2 rounded-xl p-1.5 pr-2 hover:bg-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:gap-3"
                  aria-label="Abrir menu da conta"
                >
                  <Avatar className="h-9 w-9 border-2 border-primary/20">
                    <AvatarImage src={user?.user_metadata?.avatar_url} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                      {userInitials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium text-foreground leading-tight truncate max-w-[120px]">
                      {userName}
                    </p>
                    <p className="text-xs text-muted-foreground leading-tight truncate max-w-[120px]">
                      {user?.email}
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                  <Link to="/escola/perfil" className="flex items-center gap-2 cursor-pointer">
                    <User className="h-4 w-4" />
                    Conta Corporativa
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sair da Conta
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 md:px-6 md:pb-6 md:pt-5">
          <PageTransition key={location.pathname} className="page-stagger">
            <Outlet context={{ activePlan: "basic", planLoading: false } satisfies StudentOutletContext} />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}
