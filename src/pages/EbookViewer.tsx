import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, BookOpen, CheckCircle2, Circle } from "lucide-react";
import { Paywall } from "@/components/Paywall";

interface EbookData {
  id: string;
  title: string;
  description: string | null;
  cover_image: string | null;
  file_url: string;
}

export default function EbookViewer() {
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [ebook, setEbook] = useState<EbookData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);
  const [accessId, setAccessId] = useState<string | null>(null);
  const [marking, setMarking] = useState(false);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchEbookAndProgress = async () => {
      if (!id || !user) return;

      try {
        const [ebookRes, progressRes, subRes] = await Promise.all([
          supabase
            .from("ebooks")
            .select("*")
            .eq("id", id)
            .eq("is_active", true)
            .single(),
          supabase
            .from("user_content_access")
            .select("id, completed")
            .eq("user_id", user.id)
            .eq("ebook_id", id)
            .maybeSingle(),
          (supabase.from as any)("subscriptions")
            .select("plan, status")
            .eq("user_id", user.id)
            .eq("status", "active")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
        ]);

        if (ebookRes.error || !ebookRes.data) {
          navigate("/dashboard");
          return;
        }

        const plan = subRes.data?.plan ?? null;
        if (!plan) {
          setHasAccess(false);
          setEbook(ebookRes.data);
          setLoading(false);
          return;
        }
        setHasAccess(true);

        setEbook(ebookRes.data);

        // Gerar URL assinada temporária para o PDF (expira em 1 hora)
        const fileUrl = ebookRes.data.file_url;
        if (fileUrl.includes("supabase.co/storage")) {
          const urlParts = fileUrl.split("/storage/v1/object/");
          if (urlParts.length > 1) {
            const pathParts = urlParts[1].split("/");
            const visibility = pathParts[0];
            const bucket = pathParts[1];
            const filePath = pathParts.slice(2).join("/");

            if (visibility === "public") {
              setSignedUrl(fileUrl);
            } else {
              const { data } = await supabase.storage
                .from(bucket)
                .createSignedUrl(filePath, 3600);
              if (data?.signedUrl) {
                setSignedUrl(data.signedUrl);
              }
            }
          } else {
            setSignedUrl(fileUrl);
          }
        } else {
          setSignedUrl(fileUrl);
        }

        if (progressRes.data) {
          setAccessId(progressRes.data.id);
          setIsCompleted(progressRes.data.completed || false);
        } else {
          const { data: newAccess, error } = await supabase
            .from("user_content_access")
            .insert({
              user_id: user.id,
              ebook_id: id,
              completed: false,
            })
            .select("id")
            .single();

          if (!error && newAccess) {
            setAccessId(newAccess.id);
          }
        }
      } catch (error) {
        console.error("Error fetching ebook:", error);
        navigate("/dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchEbookAndProgress();
  }, [id, user, navigate]);

  const toggleCompleted = async () => {
    if (!accessId || !user) return;

    setMarking(true);
    try {
      const newStatus = !isCompleted;

      const { error } = await supabase
        .from("user_content_access")
        .update({ completed: newStatus })
        .eq("id", accessId);

      if (error) throw error;

      setIsCompleted(newStatus);
      toast({
        title: newStatus ? "Marcado como lido!" : "Desmarcado",
        description: newStatus
          ? "Este ebook foi adicionado aos seus conteúdos completos."
          : "Este ebook foi removido dos conteúdos completos.",
      });
    } catch (error) {
      console.error("Error updating progress:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o progresso.",
        variant: "destructive",
      });
    } finally {
      setMarking(false);
    }
  };

  if (authLoading || loading) {
    return (
      <Layout showFooter={false}>
        <div className="min-h-[80vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!ebook) {
    return null;
  }

  if (hasAccess === false) {
    return (
      <Layout showFooter={false}>
        <div className="py-8 px-4">
          <Button variant="ghost" size="sm" className="mb-4" onClick={() => navigate(-1)}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Voltar
          </Button>
          <Paywall
            title="Livro exclusivo para assinantes"
            description="Assine um plano para acessar este e todos os outros livros eletrônicos da Escola Moringa."
          />
        </div>
      </Layout>
    );
  }

  const viewerUrl = signedUrl
    ? `${signedUrl}#toolbar=0&navpanes=0&scrollbar=1&statusbar=0&messages=0&download=0&print=0`
    : null;

  return (
    <Layout showFooter={false}>
      <div className="container py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/dashboard/ebooks">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h1 className="font-heading font-bold text-lg text-foreground">
                  {ebook.title}
                </h1>
                <p className="text-sm text-muted-foreground">Livro eletrônico</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={isCompleted ? "default" : "outline"}
              size="sm"
              onClick={toggleCompleted}
              disabled={marking}
              className={isCompleted ? "bg-green-600 hover:bg-green-700" : ""}
            >
              {marking ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : isCompleted ? (
                <CheckCircle2 className="h-4 w-4 mr-2" />
              ) : (
                <Circle className="h-4 w-4 mr-2" />
              )}
              {isCompleted ? "Lido" : "Marcar como lido"}
            </Button>
          </div>
        </div>

        {/* PDF Viewer — toolbar escondida para impedir download/impressão */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-lg">
          {viewerUrl ? (
            <iframe
              src={viewerUrl}
              className="w-full h-[80vh]"
              title={ebook.title}
            />
          ) : (
            <div className="w-full h-[80vh] flex items-center justify-center">
              <div className="text-center">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Não foi possível carregar o documento.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
