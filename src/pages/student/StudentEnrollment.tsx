import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  User,
  Mail,
  Calendar,
  CheckCircle2,
  Clock,
  Play,
  BookOpen,
  Award,
  Shield,
  Loader2,
  Save,
  GraduationCap,
  UserCircle,
  Send,
  Check,
  CreditCard,
} from "lucide-react";
import { toast } from "sonner";
import { caktoPlanUrl } from "@/lib/checkout";

type TutorRequestStatus = "none" | "pending" | "approved";
type SaveState = "idle" | "saving" | "saved";

export default function StudentEnrollment() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Dados da matrícula (read-only)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isActive, setIsActive] = useState(true);
  const [createdAt, setCreatedAt] = useState("");
  const [role, setRole] = useState("student");
  const [totalLoginDays, setTotalLoginDays] = useState(0);
  const [lastLoginDate, setLastLoginDate] = useState<string | null>(null);
  const [videosWatched, setVideosWatched] = useState(0);
  const [totalVideos, setTotalVideos] = useState(0);
  const [ebooksRead, setEbooksRead] = useState(0);
  const [totalEbooks, setTotalEbooks] = useState(0);

  // Plano / assinatura
  const [subscription, setSubscription] = useState<{ plan: string; status: string; expires_at: string | null } | null>(null);

  // Dados editáveis do perfil
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [initialFullName, setInitialFullName] = useState("");
  const [initialBio, setInitialBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const savedRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Tutor
  const [communityRole, setCommunityRole] = useState<"aluno" | "tutor">("aluno");
  const [tutorRequestStatus, setTutorRequestStatus] = useState<TutorRequestStatus>("none");
  const [requestingTutor, setRequestingTutor] = useState(false);
  const [tutorDialogOpen, setTutorDialogOpen] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      if (!user) return;
      try {
        const [profileRes, roleRes, loginDaysRes, accessRes, vCount, eCount, subRes] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).single(),
          supabase.from("user_roles").select("role").eq("user_id", user.id).single(),
          supabase.from("user_login_days").select("login_date").eq("user_id", user.id).order("login_date", { ascending: false }),
          supabase.from("user_content_access").select("video_id, ebook_id, completed").eq("user_id", user.id).eq("completed", true),
          supabase.from("videos").select("id", { count: "exact", head: true }).eq("is_active", true),
          supabase.from("ebooks").select("id", { count: "exact", head: true }).eq("is_active", true),
          supabase.from("subscriptions").select("plan, status, expires_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
        ]);

        const p = profileRes.data;
        if (p) {
          const name = p.full_name ?? user.user_metadata?.full_name ?? "";
          setFullName(name);
          setInitialFullName(name);
          setBio((p.bio as string) ?? "");
          setInitialBio((p.bio as string) ?? "");
          setAvatarUrl((p as any).avatar_url ?? null);
          setIsActive((p as any).is_active ?? true);
          setCreatedAt(p.created_at ?? user.created_at ?? "");
          setCommunityRole((p.community_role as "aluno" | "tutor") ?? "aluno");
          setTutorRequestStatus((p.tutor_request_status as TutorRequestStatus) ?? "none");
        }

        if (subRes.data) setSubscription(subRes.data);
        setRole(roleRes.data?.role ?? "student");
        const logins = loginDaysRes.data ?? [];
        setTotalLoginDays(logins.length);
        setLastLoginDate(logins[0]?.login_date ?? null);
        setVideosWatched(accessRes.data?.filter((a) => a.video_id).length ?? 0);
        setTotalVideos(vCount.count ?? 0);
        setEbooksRead(accessRes.data?.filter((a) => a.ebook_id).length ?? 0);
        setTotalEbooks(eCount.count ?? 0);
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [user]);

  const hasChanges = fullName.trim() !== initialFullName.trim() || bio.trim() !== initialBio.trim();

  const handleSave = async () => {
    if (!user || !hasChanges) return;
    setSaving(true);
    setSaveState("saving");
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName.trim() || null, bio: bio.trim() || null, updated_at: new Date().toISOString() })
        .eq("id", user.id);
      if (error) throw error;
      setInitialFullName(fullName.trim());
      setInitialBio(bio.trim());
      setSaveState("saved");
      toast.success("Perfil atualizado com sucesso!");
      if (savedRef.current) clearTimeout(savedRef.current);
      savedRef.current = setTimeout(() => setSaveState("idle"), 2000);
    } catch (err) {
      console.error("Erro ao salvar:", err);
      setSaveState("idle");
      toast.error("Não foi possível salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const handleRequestTutor = async () => {
    if (!user) return;
    setRequestingTutor(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ tutor_request_status: "pending", updated_at: new Date().toISOString() })
        .eq("id", user.id);
      if (error) throw error;
      setTutorRequestStatus("pending");
      setTutorDialogOpen(false);
      toast.success("Solicitação enviada! O administrador analisará em breve.");
    } catch (err) {
      console.error("Erro ao enviar solicitação:", err);
      toast.error("Não foi possível enviar. Tente novamente.");
    } finally {
      setRequestingTutor(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const userName = fullName || user?.user_metadata?.full_name || "Aluno";
  const initials = userName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  const enrollmentDate = new Date(createdAt);
  const formattedDate = enrollmentDate.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
  const diffDays = Math.floor((Date.now() - enrollmentDate.getTime()) / (1000 * 60 * 60 * 24));
  const diffMonths = Math.floor(diffDays / 30);
  const tempoMatricula = diffMonths > 0 ? `${diffMonths} ${diffMonths === 1 ? "mês" : "meses"}` : `${diffDays} ${diffDays === 1 ? "dia" : "dias"}`;

  const totalContent = totalVideos + totalEbooks;
  const completedContent = videosWatched + ebooksRead;
  const progressPercent = totalContent > 0 ? Math.round((completedContent / totalContent) * 100) : 0;

  const roleLabel: Record<string, string> = { student: "Aluno", admin: "Administrador", tutor: "Tutor" };

  return (
    <div className="space-y-6 max-w-3xl mx-auto w-full">
      <div>
        <h2 className="font-heading text-xl font-bold text-foreground mb-1">Minha Matrícula</h2>
        <p className="text-sm text-muted-foreground">
          Informações da sua matrícula, perfil e progresso na Escola do Mestre da Moringa.
        </p>
      </div>

      {/* ===== CARD PRINCIPAL ===== */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <Avatar className="h-20 w-20 border-4 border-primary/20">
              <AvatarImage src={avatarUrl ?? undefined} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h3 className="font-heading text-lg font-bold text-foreground">{userName}</h3>
                <Badge className={isActive ? "bg-green-500/10 text-green-700 border-green-500/20" : "bg-red-500/10 text-red-700 border-red-500/20"}>
                  {isActive ? (<><CheckCircle2 className="h-3 w-3 mr-1" />Matrícula Ativa</>) : "Matrícula Inativa"}
                </Badge>
              </div>
              <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><Mail className="h-4 w-4 flex-shrink-0" />{user?.email}</span>
                <span className="flex items-center gap-2"><Shield className="h-4 w-4 flex-shrink-0" />{roleLabel[role] ?? role}</span>
                <span className="flex items-center gap-2"><Calendar className="h-4 w-4 flex-shrink-0" />Desde {formattedDate} ({tempoMatricula})</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ===== PLANO ATIVO ===== */}
      <Card className={subscription?.status === "active" ? "border-primary/30 bg-primary/5" : "border-amber-500/30 bg-amber-500/5"}>
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${subscription?.status === "active" ? "bg-primary/10" : "bg-amber-500/10"}`}>
                <CreditCard className={`h-5 w-5 ${subscription?.status === "active" ? "text-primary" : "text-amber-600"}`} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Plano atual</p>
                {subscription ? (
                  <>
                    <p className="font-semibold text-foreground">
                      {subscription.plan === "vip" ? "Plano VIP" : "Plano Básico"}
                      {" — "}
                      <span className={subscription.status === "active" ? "text-green-700" : "text-amber-600"}>
                        {subscription.status === "active" ? "Ativo" : subscription.status === "pending" ? "Pendente" : subscription.status === "expired" ? "Expirado" : "Cancelado"}
                      </span>
                    </p>
                    {subscription.expires_at && (
                      <p className="text-xs text-muted-foreground">
                        Válido até {new Date(subscription.expires_at).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="font-semibold text-amber-600">Nenhum plano ativo</p>
                )}
              </div>
            </div>
            {!subscription && (
              <Button asChild size="sm" variant="outline">
                <a href={caktoPlanUrl("basic", user?.email)} target="_blank" rel="noopener noreferrer">
                  Assinar agora
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ===== ESTATÍSTICAS ===== */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Play className="h-5 w-5 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{videosWatched}<span className="text-sm font-normal text-muted-foreground">/{totalVideos}</span></p>
            <p className="text-xs text-muted-foreground">Vídeos concluídos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <BookOpen className="h-5 w-5 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">{ebooksRead}<span className="text-sm font-normal text-muted-foreground">/{totalEbooks}</span></p>
            <p className="text-xs text-muted-foreground">Livros lidos</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Award className="h-5 w-5 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-primary">{progressPercent}%</p>
            <p className="text-xs text-muted-foreground">Progresso geral</p>
          </CardContent>
        </Card>
      </div>

      {/* ===== EDITAR PERFIL ===== */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <User className="h-5 w-5" />
            Meu Perfil
          </CardTitle>
          <CardDescription>
            Seu nome e biografia são exibidos na Comunidade para outros alunos e tutores.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Nome exibido</Label>
            <Input
              id="full_name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Seu nome"
              className="min-h-[40px]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Biografia</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ex: Estudante de agronomia, interessado em sustentabilidade..."
              rows={4}
              className="resize-y min-h-[100px]"
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground">{bio.length}/500</p>
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving || !hasChanges} className="gap-2 min-h-[40px]">
              {saveState === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
              {saveState === "saved" && <Check className="h-4 w-4" />}
              {saveState === "idle" && <Save className="h-4 w-4" />}
              {saveState === "saving" ? "Salvando…" : saveState === "saved" ? "Salvo" : "Salvar perfil"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ===== PAPEL NA COMUNIDADE ===== */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <GraduationCap className="h-5 w-5" />
            Papel na Comunidade
          </CardTitle>
          <CardDescription>
            Como você aparece nas salas da Comunidade.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {communityRole === "tutor" ? (
            <div className="flex items-center gap-3 rounded-xl border-2 border-primary bg-primary/10 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/20">
                <GraduationCap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">Você é Tutor</p>
                <p className="text-sm text-muted-foreground">Aprovado para ajudar outros nas salas da Comunidade.</p>
              </div>
            </div>
          ) : tutorRequestStatus === "pending" ? (
            <Alert className="border-amber-500/50 bg-amber-500/10">
              <AlertDescription className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0" />
                Solicitação de tutor enviada. Aguardando aprovação do administrador.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-xl border-2 border-border bg-muted/30 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <UserCircle className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Aluno</p>
                  <p className="text-sm text-muted-foreground">Estou aqui para aprender e trocar ideias.</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                Quer ajudar outros como tutor? Envie uma solicitação.
              </p>
              <AlertDialog open={tutorDialogOpen} onOpenChange={setTutorDialogOpen}>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="outline" className="gap-2 min-h-[40px]">
                    <Send className="h-4 w-4" />
                    Solicitar ser tutor
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Solicitar ser tutor</AlertDialogTitle>
                    <AlertDialogDescription>
                      Sua solicitação será enviada ao administrador. Deseja continuar?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={(e) => { e.preventDefault(); handleRequestTutor(); }}
                      disabled={requestingTutor}
                      className="gap-2"
                    >
                      {requestingTutor ? (<><Loader2 className="h-4 w-4 animate-spin" />Enviando…</>) : "Confirmar"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
