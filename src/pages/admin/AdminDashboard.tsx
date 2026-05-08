import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users,
  BookOpen,
  Play,
  Clock,
  Award,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

interface Stats {
  totalUsers: number;
  totalEbooks: number;
  totalVideos: number;
  activeUsers: number;
  completionRate: number;
  newEnrollmentsMonth: number;
}

interface EngagementDay {
  day: string;
  videos: number;
  ebooks: number;
}

interface PopularCourse {
  name: string;
  alunos: number;
}

interface TopStudent {
  id: string;
  name: string;
  completed: number;
  avatar?: string;
}


const DAY_LABELS: Record<number, string> = {
  0: "Dom",
  1: "Seg",
  2: "Ter",
  3: "Qua",
  4: "Qui",
  5: "Sex",
  6: "Sáb",
};


export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalEbooks: 0,
    totalVideos: 0,
    activeUsers: 0,
    completionRate: 0,
    newEnrollmentsMonth: 0,
  });
  const [engagementData, setEngagementData] = useState<EngagementDay[]>([]);
  const [popularCourses, setPopularCourses] = useState<PopularCourse[]>([]);
  const [topStudents, setTopStudents] = useState<TopStudent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const now = new Date();
        const thirtyDaysAgo = new Date(now);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const [
          profilesRes,
          ebooksRes,
          videosRes,
          accessLast7Res,
          accessLast30Res,
          accessCompletedRes,
          accessTotalRes,
          profilesMonthRes,
        ] = await Promise.all([
          supabase.from("profiles").select("id, created_at"),
          supabase.from("ebooks").select("id", { count: "exact", head: true }),
          supabase.from("videos").select("id, title"),
          supabase
            .from("user_content_access")
            .select("user_id, updated_at, video_id, ebook_id")
            .gte("updated_at", sevenDaysAgo.toISOString()),
          supabase
            .from("user_content_access")
            .select("user_id")
            .gte("updated_at", thirtyDaysAgo.toISOString()),
          supabase
            .from("user_content_access")
            .select("id, user_id")
            .eq("completed", true),
          supabase.from("user_content_access").select("id"),
          supabase
            .from("profiles")
            .select("id", { count: "exact", head: true })
            .gte("created_at", startOfMonth.toISOString()),
        ]);

        const totalAccess = accessTotalRes.data?.length || 1;
        const completedCount = accessCompletedRes.data?.length || 0;
        const totalProfiles = profilesRes.data?.length || 0;

        const activeUserIds = new Set<string>();
        (accessLast30Res.data || []).forEach((r: { user_id: string }) => {
          activeUserIds.add(r.user_id);
        });

        const videosList = (videosRes.data as { id: string; title: string }[] | null) || [];
        setStats({
          totalUsers: totalProfiles,
          totalEbooks: ebooksRes.count || 0,
          totalVideos: videosList.length,
          activeUsers: activeUserIds.size,
          completionRate: Math.round((completedCount / totalAccess) * 100),
          newEnrollmentsMonth: profilesMonthRes.count || 0,
        });

        // Engajamento semanal: agrupar por dia (últimos 7 dias)
        const dayCounts: Record<string, { videos: number; ebooks: number }> = {};
        for (let i = 6; i >= 0; i--) {
          const d = new Date(now);
          d.setDate(d.getDate() - i);
          const key = d.toISOString().slice(0, 10);
          dayCounts[key] = { videos: 0, ebooks: 0 };
        }
        (accessLast7Res.data || []).forEach((r: { updated_at: string | null; video_id: string | null; ebook_id: string | null }) => {
          if (!r.updated_at) return;
          const key = r.updated_at.slice(0, 10);
          if (!dayCounts[key]) return;
          if (r.video_id) dayCounts[key].videos += 1;
          if (r.ebook_id) dayCounts[key].ebooks += 1;
        });
        const sortedDays = Object.entries(dayCounts)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([dateStr, counts]) => {
            const d = new Date(dateStr + "T12:00:00");
            const dayName = DAY_LABELS[d.getDay()] ?? dateStr.slice(8, 10);
            return {
              day: dayName,
              videos: counts.videos,
              ebooks: counts.ebooks,
            };
          });
        setEngagementData(sortedDays);

        // Treinamentos mais populares: contar acessos por video_id (últimos 7 dias)
        const videoCounts: Record<string, number> = {};
        (accessLast7Res.data || []).forEach((r: { video_id: string | null }) => {
          if (r.video_id) {
            videoCounts[r.video_id] = (videoCounts[r.video_id] || 0) + 1;
          }
        });
        const videoIds = Object.entries(videoCounts)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([id]) => id);
        const titleMap = Object.fromEntries(videosList.map((v) => [v.id, v.title]));
        const popular = videoIds.map((id) => ({
          name: titleMap[id] || "Sem título",
          alunos: videoCounts[id] || 0,
        }));
        setPopularCourses(popular.length ? popular : []);

        // Top colaboradores: concluídos por user_id
        const completedByUser: Record<string, number> = {};
        (accessCompletedRes.data || []).forEach((r: { user_id: string }) => {
          completedByUser[r.user_id] = (completedByUser[r.user_id] || 0) + 1;
        });
        const topUserIds = Object.entries(completedByUser)
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([id]) => id);
        if (topUserIds.length > 0) {
          const { data: profileList } = await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", topUserIds);
          const names: Record<string, string> = {};
          (profileList || []).forEach((p: { id: string; full_name: string | null }) => {
            names[p.id] = p.full_name || "Sem nome";
          });
          setTopStudents(
            topUserIds.map((id, idx) => ({
              id,
              name: names[id] || "Sem nome",
              completed: completedByUser[id] || 0,
            }))
          );
        } else {
          setTopStudents([]);
        }

      } catch (error) {
        console.error("Error fetching dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Colaboradores Ativos",
      value: stats.activeUsers,
      icon: Users,
      format: (v: number) => v.toLocaleString("pt-BR"),
    },
    {
      title: "Novas Matrículas (Mês)",
      value: stats.newEnrollmentsMonth,
      icon: BookOpen,
      format: (v: number) => v.toLocaleString("pt-BR"),
    },
    {
      title: "Total de Conteúdos",
      value: stats.totalVideos + stats.totalEbooks,
      icon: Play,
      format: (v: number) => v.toLocaleString("pt-BR"),
    },
    {
      title: "Taxa de Conclusão",
      value: stats.completionRate,
      icon: Award,
      format: (v: number) => `${v}%`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">
          Dashboard
        </h2>
        <p className="text-sm text-muted-foreground">
          Visão geral da plataforma V.A Academy
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/admin/cursos">Gerenciar cursos</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/admin/cursos/novo">Novo curso</Link>
        </Button>
      </div>

      {/* Top Stats — só valores reais, sem badge de variação mockado */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Card
            key={card.title}
            className="rounded-xl border-none bg-white shadow-sm"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className="rounded-lg bg-brand-blue/10 p-2">
                <card.icon className="h-4 w-4 text-brand-blue" aria-hidden />
              </div>
            </CardHeader>
            <CardContent>
              <p className="font-heading text-3xl font-bold text-foreground tabular-nums">
                {loading ? "—" : card.format(card.value)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card className="rounded-xl border-none bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-base font-semibold">
                Engajamento Semanal
              </CardTitle>
            </CardHeader>
            <CardContent>
              {engagementData.length === 0 && !loading ? (
                <p className="text-sm text-muted-foreground py-12 text-center">
                  Nenhum dado de engajamento nos últimos 7 dias.
                </p>
              ) : (
                <>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={engagementData}
                        margin={{ top: 5, right: 20, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="gradVideos" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#1769E0" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#1769E0" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="gradEbooks" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#12BDF4" stopOpacity={0.28} />
                            <stop offset="95%" stopColor="#12BDF4" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="day"
                          tick={{ fontSize: 12, fill: "#9ca3af" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fontSize: 12, fill: "#9ca3af" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "0.75rem",
                            border: "none",
                            boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="videos"
                          name="Vídeos assistidos"
                          stroke="#1769E0"
                          strokeWidth={2}
                          fill="url(#gradVideos)"
                        />
                        <Area
                          type="monotone"
                          dataKey="ebooks"
                          name="Materiais lidos"
                          stroke="#12BDF4"
                          strokeWidth={2}
                          fill="url(#gradEbooks)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-3 flex items-center gap-6 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-blue" aria-hidden />
                      Vídeos assistidos
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="inline-block h-2.5 w-2.5 rounded-full bg-brand-cyan" aria-hidden />
                      Ebooks lidos
                    </span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-xl border-none bg-white shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-base font-semibold">
                Treinamentos Mais Populares
              </CardTitle>
            </CardHeader>
            <CardContent>
              {popularCourses.length === 0 && !loading ? (
                <p className="text-sm text-muted-foreground py-12 text-center">
                  Nenhum acesso a vídeos nos últimos 7 dias.
                </p>
              ) : popularCourses.length === 0 ? (
                <p className="text-sm text-muted-foreground py-12 text-center">
                  Carregando…
                </p>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={popularCourses}
                      layout="vertical"
                      margin={{ top: 0, right: 20, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#f0f0f0"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 12, fill: "#9ca3af" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        dataKey="name"
                        type="category"
                        tick={{ fontSize: 12, fill: "#6b7280" }}
                        width={160}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "0.75rem",
                          border: "none",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                        }}
                      />
                      <Bar
                        dataKey="alunos"
                        name="Acessos"
                        fill="#1769E0"
                        radius={[0, 6, 6, 0]}
                        barSize={20}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="rounded-xl border-none bg-white shadow-sm">
            <CardHeader className="flex flex-row items-center gap-2">
              <Award className="h-4 w-4 text-brand-purple" aria-hidden />
              <CardTitle className="font-heading text-base font-semibold">
                Top Colaboradores (concluídos)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading && topStudents.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">Carregando…</p>
              ) : topStudents.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">
                  Nenhum conteúdo concluído ainda.
                </p>
              ) : (
                topStudents.map((student, idx) => (
                  <div key={student.id} className="flex items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                        idx === 0
                          ? "bg-brand-purple/10 text-brand-purple"
                          : idx === 1
                            ? "bg-slate-200 text-slate-600"
                            : idx === 2
                              ? "bg-brand-cyan/10 text-brand-blue"
                              : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={student.avatar} />
                      <AvatarFallback className="bg-brand-blue/10 text-brand-blue text-xs font-semibold">
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {student.name}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-brand-blue tabular-nums">
                      {student.completed} concluídos
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
