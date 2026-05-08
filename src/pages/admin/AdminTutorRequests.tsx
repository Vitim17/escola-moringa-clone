import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Loader2, GraduationCap, UserCheck, UserX } from "lucide-react";
import { EmptyState } from "@/components/ds";

interface PendingTutor {
  id: string;
  full_name: string | null;
  email: string;
  bio: string | null;
  tutor_request_status: string | null;
  created_at: string;
}

export default function AdminTutorRequests() {
  const [pending, setPending] = useState<PendingTutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchPending = async () => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, bio, tutor_request_status, created_at")
        .eq("tutor_request_status", "pending")
        .order("updated_at", { ascending: false });

      if (error) throw error;
      setPending((data as PendingTutor[]) ?? []);
    } catch (err) {
      console.error("Erro ao carregar solicitações:", err);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as solicitações de tutor.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleApprove = async (profile: PendingTutor) => {
    if (!confirm(`Aprovar ${profile.full_name || profile.email} como tutor?`)) return;
    setActingId(profile.id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          community_role: "tutor",
          tutor_request_status: "approved",
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      if (error) throw error;
      setPending((prev) => prev.filter((p) => p.id !== profile.id));
      toast({
        title: "Aprovado",
        description: `${profile.full_name || profile.email} foi aprovado como tutor.`,
      });
    } catch (err) {
      console.error("Erro ao aprovar:", err);
      toast({
        title: "Erro",
        description: "Não foi possível aprovar. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (profile: PendingTutor) => {
    if (!confirm("Rejeitar solicitação de tutor?")) return;
    setActingId(profile.id);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          tutor_request_status: "none",
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id);

      if (error) throw error;
      setPending((prev) => prev.filter((p) => p.id !== profile.id));
      toast({
        title: "Rejeitado",
        description: "Solicitação de tutor rejeitada.",
      });
    } catch (err) {
      console.error("Erro ao rejeitar:", err);
      toast({
        title: "Erro",
        description: "Não foi possível rejeitar. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setActingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl font-bold text-foreground">Solicitações de tutor</h2>
        <p className="text-muted-foreground mt-1">
          Usuários que pediram para ser tutor. Aprove ou rejeite para que a notificação seja concluída.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Pendentes
          </CardTitle>
          <CardDescription>
            {pending.length === 0
              ? "Nenhuma solicitação pendente no momento."
              : `${pending.length} solicitação(ões) aguardando sua análise.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <EmptyState
              icon={GraduationCap}
              title="Nenhuma solicitação pendente"
              description="Quando um colaborador solicitar ser tutor, ele aparecerá aqui."
            />
          ) : (
            <div className="overflow-x-auto">
            <Table className="min-w-[500px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>E-mail</TableHead>
                  <TableHead className="max-w-[200px]">Bio</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pending.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">
                      {row.full_name || "—"}
                    </TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell className="max-w-[200px] truncate text-muted-foreground text-sm">
                      {row.bio || "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => handleApprove(row)}
                          disabled={actingId !== null}
                          className="gap-1"
                        >
                          {actingId === row.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                          Aprovar
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleReject(row)}
                          disabled={actingId !== null}
                          className="gap-1"
                        >
                          {actingId === row.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <UserX className="h-4 w-4" />
                          )}
                          Rejeitar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
