import { useEffect, useState } from "react";
import { useNavigate, Link, Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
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
  BookOpen,
  Play,
  Trophy,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  Leaf,
  GraduationCap,
  Home,
  MessageCircle,
  User,
  Briefcase,
  ShoppingBag,
  ClipboardList,
  Crown,
  AlertCircle,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logoImg from "@/assets/Icone_da_empresa-removebg-preview.png";

const menuItems = [
  { icon: Home, label: "Início", path: "/dashboard" },
  { icon: BookOpen, label: "Livros eletrônicos", path: "/dashboard/ebooks" },
  { icon: Play, label: "Cursos", path: "/dashboard/videos" },
  { icon: Briefcase, label: "Profissionalizantes", path: "/dashboard/profissionalizantes" },
  { icon: Trophy, label: "Meu Progresso", path: "/dashboard/progresso" },
  { icon: ClipboardList, label: "Minha Matrícula", path: "/dashboard/matricula" },
  { icon: MessageCircle, label: "Comunidade", path: "/dashboard/comunidade" },
];

const storeItem = { icon: ShoppingBag, label: "Loja Agromoringa", path: "/dashboard/loja" };

export type SubscriptionPlan = "basic" | "vip" | null;

export interface StudentOutletContext {
  activePlan: SubscriptionPlan;
  planLoading: boolean;
}

export function useStudentContext() {
  return useOutletContext<StudentOutletContext>();
}

interface UserStats {
  videosWatched: number;
  totalVideos: number;
  ebooksRead: number;
  totalEbooks: number;
  progressPercentage: number;
}

export default function StudentLayout() {
  const { user, loading: authLoading, signOut, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("sidebar-collapsed") === "true";
    } catch {
      return false;
    }
  });
  const [userStats, setUserStats] = useState<UserStats>({
    videosWatched: 0,
    totalVideos: 0,
    ebooksRead: 0,
    totalEbooks: 0,
    progressPercentage: 0,
  });
  const [activePlan, setActivePlan] = useState<string | null | "loading">("loading");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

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
    if (!user) return;
    (supabase.from as any)("subscriptions")
      .select("plan, status")
      .eq("user_id", user.id)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
      .then(({ data }: any) => {
        setActivePlan(data ? (data as any).plan : null);
      });
  }, [user]);

  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user) return;

      try {
        // Buscar progresso do usuário (apenas completos)
        const { data: accessData } = await supabase
          .from("user_content_access")
          .select("video_id, ebook_id, completed")
          .eq("user_id", user.id)
          .eq("completed", true);

        // Contar totais de conteúdo disponível
        const [videosCount, ebooksCount] = await Promise.all([
          supabase.from("videos").select("id", { count: "exact", head: true }).eq("is_active", true),
          supabase.from("ebooks").select("id", { count: "exact", head: true }).eq("is_active", true),
        ]);

        const totalVideos = videosCount.count || 0;
        const totalEbooks = ebooksCount.count || 0;
        const videosWatched = accessData?.filter(a => a.video_id).length || 0;
        const ebooksRead = accessData?.filter(a => a.ebook_id).length || 0;
        const totalContent = totalVideos + totalEbooks;
        const completedContent = videosWatched + ebooksRead;
        const progress = totalContent > 0 ? Math.round((completedContent / totalContent) * 100) : 0;

        setUserStats({
          videosWatched,
          totalVideos,
          ebooksRead,
          totalEbooks,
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
      } catch {}
      return next;
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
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

  if (!user) {
    return null;
  }

  const userName = user?.user_metadata?.full_name || "Aluno";
  const userInitials = userName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const isCommunityPage = location.pathname === "/dashboard/comunidade";

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - oculta na Comunidade para evitar duas sidebars */}
      {!isCommunityPage && (
      <aside
        role="navigation"
        aria-label="Menu principal do aluno"
        className={`fixed inset-y-0 left-0 z-50 bg-sidebar transform transition-[transform,width] duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } ${sidebarCollapsed ? "lg:w-20 w-72" : "w-72"}`}
      >
        <div className="flex flex-col h-full w-full">
          {/* Logo + botão retrair */}
          <div className={`border-b border-sidebar-border flex items-center gap-2 ${sidebarCollapsed ? "flex-col p-3" : "p-4 justify-between"}`}>
            <Link
              to="/"
              className={`flex items-center gap-3 group focus-ring rounded-xl min-w-0 ${sidebarCollapsed ? "justify-center" : "flex-1"}`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary shadow-lg transition-transform duration-200 ease-out group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-sidebar-ring overflow-hidden">
                <img src={logoImg} alt="Agromoringa" className="h-10 w-10 object-contain" />
              </div>
              {!sidebarCollapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-heading text-base font-semibold text-sidebar-foreground truncate">
                    Escola Moringa
                  </span>
                  <span className="text-xs font-medium text-sidebar-primary tracking-wider flex items-center gap-1">
                    <GraduationCap className="h-3 w-3 shrink-0" />
                    ÁREA DO ALUNO
                  </span>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={toggleSidebarCollapsed}
              aria-label={sidebarCollapsed ? "Expandir menu" : "Retrair menu"}
              className={`hidden lg:flex hover:bg-sidebar-accent rounded-xl text-sidebar-foreground/70 hover:text-sidebar-foreground transition-colors focus-ring shrink-0 ${
                sidebarCollapsed ? "h-9 w-9 items-center justify-center" : "p-2"
              }`}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-5 w-5" />
              ) : (
                <ChevronLeft className="h-5 w-5" />
              )}
            </button>
          </div>

          {/* Banner sem plano ativo */}
          {activePlan === null && !sidebarCollapsed && (
            <div className="mx-3 mt-3">
              <div className="rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-amber-500/30 p-3">
                <div className="flex items-center gap-2 mb-2">
                  <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                  <span className="text-xs font-semibold text-sidebar-foreground">Sem plano ativo</span>
                </div>
                <p className="text-[11px] text-sidebar-foreground/70 leading-relaxed mb-3">
                  Assine um plano para acessar todos os cursos e conteúdos da escola.
                </p>
                <a
                  href={user ? `https://pay.cakto.com.br/33pyxkf_823679?email=${encodeURIComponent(user.email ?? "")}` : "/auth?mode=signup"}
                  target={user ? "_blank" : undefined}
                  rel={user ? "noopener noreferrer" : undefined}
                  className="flex items-center justify-center gap-1.5 w-full rounded-lg bg-sidebar-primary text-sidebar-primary-foreground text-xs font-semibold py-2 hover:opacity-90 transition-opacity"
                >
                  <Crown className="h-3.5 w-3.5" />
                  Assinar agora
                </a>
              </div>
            </div>
          )}
          {activePlan === null && sidebarCollapsed && (
            <div className="flex justify-center mt-3">
              <a
                href={user ? `https://pay.cakto.com.br/33pyxkf_823679?email=${encodeURIComponent(user.email ?? "")}` : "/auth?mode=signup"}
                target={user ? "_blank" : undefined}
                rel={user ? "noopener noreferrer" : undefined}
                title="Assinar plano"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 hover:bg-amber-500/30 transition-colors"
              >
                <Crown className="h-5 w-5" />
              </a>
            </div>
          )}

          {/* Badge plano ativo */}
          {activePlan && activePlan !== "loading" && !sidebarCollapsed && (
            <div className="mx-3 mt-3">
              <div className="rounded-xl bg-gradient-to-br from-green-500/15 to-emerald-500/15 border border-green-500/25 p-2.5 flex items-center gap-2">
                <Crown className="h-4 w-4 text-green-600 flex-shrink-0" />
                <span className="text-xs font-semibold text-sidebar-foreground">
                  Plano {activePlan === "vip" ? "VIP" : "Básico"} ativo
                </span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className={`flex-1 overflow-y-auto pt-4 ${sidebarCollapsed ? "px-2 py-3 space-y-1" : "p-4 space-y-1"}`}>
            {!sidebarCollapsed && (
              <p className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider px-4 mb-2">
                Menu Principal
              </p>
            )}
            {menuItems.map((item) => {
              const isActive = location.pathname === item.path || 
                (item.path !== "/dashboard" && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`flex items-center rounded-xl text-sm font-medium transition-colors duration-200 focus-ring ${
                    sidebarCollapsed
                      ? "h-11 w-full justify-center min-w-0"
                      : "gap-3 px-4 py-3"
                  } ${
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  }`}
                >
                  <item.icon className={`h-5 w-5 shrink-0 ${isActive ? "" : "opacity-80"}`} />
                  {!sidebarCollapsed && (
                    <>
                      {item.label}
                      {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
                    </>
                  )}
                </Link>
              );
            })}

            {/* Store Link */}
            <div className="my-4 border-t border-sidebar-border" />
            {!sidebarCollapsed && (
              <p className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider px-4 mb-2">
                Loja
              </p>
            )}
            {(() => {
              const isStoreActive = location.pathname === storeItem.path;
              return (
                <Link
                  to={storeItem.path}
                  onClick={() => setSidebarOpen(false)}
                  aria-current={isStoreActive ? "page" : undefined}
                  title={sidebarCollapsed ? storeItem.label : undefined}
                  className={`flex items-center rounded-xl text-sm font-medium transition-colors duration-200 focus-ring ${
                    sidebarCollapsed
                      ? "h-11 w-full justify-center min-w-0"
                      : "gap-3 px-4 py-3"
                  } ${
                    isStoreActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                  }`}
                >
                  <storeItem.icon className={`h-5 w-5 shrink-0 ${isStoreActive ? "" : "opacity-80"}`} />
                  {!sidebarCollapsed && (
                    <>
                      {storeItem.label}
                      {isStoreActive && <ChevronRight className="h-4 w-4 ml-auto" />}
                    </>
                  )}
                </Link>
              );
            })()}

            {/* Admin Link (if admin) */}
            {isAdmin && (
              <>
                <div className="my-4 border-t border-sidebar-border" />
                {!sidebarCollapsed && (
                  <p className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider px-4 mb-2">
                    Administração
                  </p>
                )}
                <Link
                  to="/admin"
                  onClick={() => setSidebarOpen(false)}
                  title={sidebarCollapsed ? "Painel Admin" : undefined}
                  className={`flex items-center rounded-xl text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors duration-200 focus-ring ${
                    sidebarCollapsed ? "h-11 w-full justify-center min-w-0" : "gap-3 px-4 py-3"
                  }`}
                >
                  <LayoutDashboard className="h-5 w-5 shrink-0 opacity-80" />
                  {!sidebarCollapsed && "Painel Admin"}
                </Link>
              </>
            )}
          </nav>

          {/* Quick Stats - escondido quando retraído */}
          {!sidebarCollapsed && (
            <div className="px-4 py-3 mx-4 mb-4 rounded-xl bg-sidebar-accent/30 border border-sidebar-border">
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center">
                  <div className="text-lg font-bold text-sidebar-primary">
                    {userStats.videosWatched}
                    <span className="text-sidebar-foreground/50 font-normal">/{userStats.totalVideos}</span>
                  </div>
                  <div className="text-xs text-sidebar-foreground/60">Vídeos assistidos</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-sidebar-primary">
                    {userStats.ebooksRead}
                    <span className="text-sidebar-foreground/50 font-normal">/{userStats.totalEbooks}</span>
                  </div>
                  <div className="text-xs text-sidebar-foreground/60">Livros lidos</div>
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
          className="fixed inset-0 z-40 bg-foreground/50 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar premium */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-4 md:px-6 py-3 bg-card/95 backdrop-blur border-b border-border">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            {isCommunityPage ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus-ring rounded-lg px-2 py-1.5"
              >
                <ChevronRight className="h-5 w-5 rotate-180" aria-hidden />
                Voltar ao Dashboard
              </Link>
            ) : (
              <>
                <button
                  type="button"
                  aria-label={sidebarOpen ? "Fechar menu" : "Abrir menu"}
                  className="lg:hidden p-2 hover:bg-accent rounded-xl transition-colors focus-ring min-w-[44px] min-h-[44px]"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                  {sidebarOpen ? (
                    <X className="h-5 w-5" />
                  ) : (
                    <Menu className="h-5 w-5" />
                  )}
                </button>
                <div>
                  <h1 className="font-heading font-bold text-lg text-foreground">
                    {menuItems.find(item =>
                      location.pathname === item.path ||
                      (item.path !== "/dashboard" && location.pathname.startsWith(item.path))
                    )?.label || "Dashboard"}
                  </h1>
                  <p className="text-xs text-muted-foreground hidden sm:block">
                    Bem-vindo de volta, {userName.split(" ")[0]}!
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
                  className="flex items-center gap-3 rounded-xl p-1.5 pr-2 hover:bg-accent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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
                  <Link to="/dashboard/matricula" className="flex items-center gap-2 cursor-pointer">
                    <User className="h-4 w-4" />
                    Minha Matrícula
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
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          <Outlet context={{ activePlan: activePlan === "loading" ? null : activePlan, planLoading: activePlan === "loading" } satisfies StudentOutletContext} />
        </main>
      </div>
    </div>
  );
}
