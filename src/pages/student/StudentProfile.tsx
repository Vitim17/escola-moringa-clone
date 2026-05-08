import { useEffect, useState, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Loader2, Save, GraduationCap, UserCircle, Send, Clock, Check } from "lucide-react";
import { toast } from "sonner";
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

type TutorRequestStatus = "none" | "pending" | "approved";
type SaveState = "idle" | "saving" | "saved";

export default function StudentProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const savedRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [requestingTutor, setRequestingTutor] = useState(false);
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [initialFullName, setInitialFullName] = useState("");
  const [initialBio, setInitialBio] = useState("");
  const [tutorRequestStatus, setTutorRequestStatus] = useState<TutorRequestStatus>("none");
  const [communityRole, setCommunityRole] = useState<"aluno" | "tutor">("aluno");
  const [tutorDialogOpen, setTutorDialogOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, bio, community_role, tutor_request_status")
          .eq("id", user.id)
          .maybeSingle();

        if (error) {
          console.error("Erro ao carregar perfil:", error);
          toast.error("Não foi possível carregar seu perfil.");
          return;
        }
        if (data) {
          const name = data.full_name ?? "";
          const bioVal = (data.bio as string) ?? "";
          setFullName(name);
          setBio(bioVal);
          setInitialFullName(name);
          setInitialBio(bioVal);
          setCommunityRole((data.community_role as "aluno" | "tutor") ?? "aluno");
          setTutorRequestStatus((data.tutor_request_status as TutorRequestStatus) ?? "none");
        } else {
          const name = user.user_metadata?.full_name ?? "";
          setFullName(name);
          setInitialFullName(name);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const hasChanges =
    fullName.trim() !== initialFullName.trim() || bio.trim() !== initialBio.trim();

  const handleSave = async () => {
    if (!user || !hasChanges) return;
    setSaving(true);
    setSaveState("saving");
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          bio: bio.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) throw error;
      setInitialFullName(fullName.trim());
      setInitialBio(bio.trim());
      setSaveState("saved");
      toast.success("Perfil atualizado com sucesso!");
      if (savedRef.current) clearTimeout(savedRef.current);
      savedRef.current = setTimeout(() => setSaveState("idle"), 2000);
    } catch (err) {
      console.error("Erro ao salvar perfil:", err);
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
        .update({
          tutor_request_status: "pending",
          updated_at: new Date().toISOString(),
        })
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
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" aria-hidden />
      </div>
    );
  }

  const userName = fullName || user?.user_metadata?.full_name || "Colaborador";
  const initials = userName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6">
      <div className="space-y-8 py-6">
        <div className="text-center sm:text-left">
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-foreground">Meu Perfil</h1>
          <p className="text-muted-foreground mt-2">
            Sua biografia e papel na comunidade serão exibidos na Comunidade.
          </p>
        </div>

      <Card className="shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary/20">
              <AvatarImage src={user?.user_metadata?.avatar_url} />
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">Identificação</CardTitle>
              <CardDescription>
                Nome e e-mail usados na plataforma. O e-mail não pode ser alterado aqui.
              </CardDescription>
            </div>
          </div>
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
              aria-label="Nome exibido"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            E-mail: <span className="font-medium text-foreground">{user?.email}</span>
          </p>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Biografia
          </CardTitle>
          <CardDescription>
            Conte um pouco sobre você. Esta bio aparecerá na Comunidade para outros colaboradores e tutores.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Ex: Analista de operações, gestor de equipe, colaborador em onboarding..."
            rows={5}
            className="resize-y min-h-[120px]"
            maxLength={500}
          />
          <p className="text-xs text-muted-foreground mt-2">{bio.length}/500</p>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Papel na comunidade
          </CardTitle>
          <CardDescription>
            Como você aparece nas salas da Comunidade. Para ser tutor, é necessário solicitar e aguardar aprovação do administrador.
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
                <p className="text-sm text-muted-foreground">Você foi aprovado e pode ajudar outros nas salas da Comunidade.</p>
              </div>
            </div>
          ) : tutorRequestStatus === "pending" ? (
            <Alert className="border-brand-purple/30 bg-brand-purple/5">
              <AlertDescription className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0" />
                Solicitação de tutor enviada. Aguardando aprovação do administrador. Você será notificado quando for aprovado.
              </AlertDescription>
            </Alert>
          ) : (
            <>
              <div className="flex items-center gap-3 rounded-xl border-2 border-border bg-muted/30 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-muted">
                  <UserCircle className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                <p className="font-medium text-foreground">Colaborador</p>
                  <p className="text-sm text-muted-foreground">Estou aqui para aprender e trocar ideias.</p>
                </div>
              </div>
              <div className="pt-2">
                <p className="text-sm text-muted-foreground mb-3">Quer ajudar outros como tutor? Envie uma solicitação; o administrador analisará no painel.</p>
                <AlertDialog open={tutorDialogOpen} onOpenChange={setTutorDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="gap-2 min-h-[40px]"
                      aria-label="Solicitar ser tutor"
                    >
                      <Send className="h-4 w-4" aria-hidden />
                      Solicitar ser tutor
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Solicitar ser tutor</AlertDialogTitle>
                      <AlertDialogDescription>
                        Sua solicitação será enviada ao administrador. Você será notificado quando houver uma resposta. Deseja continuar?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={(e) => {
                          e.preventDefault();
                          handleRequestTutor();
                        }}
                        disabled={requestingTutor}
                        className="gap-2"
                      >
                        {requestingTutor ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                            Enviando…
                          </>
                        ) : (
                          "Confirmar"
                        )}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col sm:flex-row justify-end gap-3 pt-2">
        <Button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="gap-2 w-full sm:w-auto min-h-[40px]"
          aria-label={saveState === "saved" ? "Salvo" : saveState === "saving" ? "Salvando" : "Salvar perfil"}
        >
          {saveState === "saving" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {saveState === "saved" && <Check className="h-4 w-4" aria-hidden />}
          {saveState !== "saved" && saveState !== "saving" && <Save className="h-4 w-4" aria-hidden />}
          {saveState === "saving"
            ? "Salvando…"
            : saveState === "saved"
              ? "Salvo"
              : "Salvar perfil"}
        </Button>
      </div>
      </div>
    </div>
  );
}
