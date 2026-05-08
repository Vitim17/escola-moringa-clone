import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Search, UserCheck, UserX, Loader2, Shield, Users } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { DataTablePremium, MetricCardPremium, PageHeaderPremium, SearchInputPremium, StatusBadgePremium } from "@/components/premium";

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  created_at: string;
  user_id?: string;
}

interface UserRole {
  user_id: string;
  role: "admin" | "student";
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);
  const [sessions, setSessions] = useState<{ [key: string]: boolean }>({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const { toast } = useToast();

  const fetchUsers = async () => {
      try {
        const [usersRes, rolesRes] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .order("created_at", { ascending: false }),
          supabase.from("user_roles").select("*"),
        ]);

        if (usersRes.data) {
          setUsers(usersRes.data);
          const activeSessions: { [key: string]: boolean } = {};
          usersRes.data.forEach((profile) => {
            activeSessions[profile.id] = profile.is_active ?? false;
          });
          setSessions(activeSessions);
        }
        if (rolesRes.data) setRoles(rolesRes.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os usuários.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    
    // Atualizar a cada 30 segundos para verificar usuários ativos
    const interval = setInterval(fetchUsers, 30000);
    return () => clearInterval(interval);
  }, []);

  const toggleUserActive = async (userId: string, currentStatus: boolean) => {
    if (!confirm(`Deseja ${currentStatus ? "desativar" : "ativar"} este usuário?`)) return;
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ is_active: !currentStatus })
        .eq("id", userId);

      if (error) throw error;

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, is_active: !currentStatus } : u))
      );

      toast({
        title: currentStatus ? "Usuário desativado" : "Usuário ativado",
        description: "Status do usuário atualizado com sucesso.",
      });
    } catch (error) {
      console.error("Error updating user:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status do usuário.",
        variant: "destructive",
      });
    }
  };

  const updateUserRole = async (profile: UserProfile, newRole: "admin" | "student") => {
    const authUserId = profile.user_id || profile.id;
    try {
      const existingRole = roles.find((r) => r.user_id === authUserId);

      if (existingRole) {
        const { error } = await supabase
          .from("user_roles")
          .update({ role: newRole })
          .eq("user_id", authUserId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("user_roles").insert({
          user_id: authUserId,
          role: newRole,
        });

        if (error) throw error;
      }

      // Atualizar lista de papéis
      const { data: updatedRoles } = await supabase.from("user_roles").select("*");
      if (updatedRoles) setRoles(updatedRoles);

      toast({
        title: "Papel atualizado",
        description: `Usuário agora é ${newRole === "admin" ? "Administrador" : "Colaborador"}.`,
      });

      setRoleDialogOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Error updating role:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o papel do usuário.",
        variant: "destructive",
      });
    }
  };

  const getUserRole = (profile: UserProfile) => {
    const authUserId = profile.user_id || profile.id;
    const role = roles.find((r) => r.user_id === authUserId);
    return role?.role || "student";
  };

  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeUsersCount = users.filter((u) => u.is_active).length;
  const adminUsersCount = users.filter((u) => getUserRole(u) === "admin").length;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeaderPremium
        title="Gestão de Usuários"
        subtitle="Controle status de acesso e perfil administrativo da plataforma."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <MetricCardPremium label="Total de usuários" value={users.length} icon={Users} />
        <MetricCardPremium label="Usuários ativos" value={activeUsersCount} icon={UserCheck} />
        <MetricCardPremium label="Administradores" value={adminUsersCount} icon={Shield} />
      </div>

      <SearchInputPremium value={searchTerm} onChange={setSearchTerm} placeholder="Buscar por nome ou e-mail..." />

      <div className="space-y-3 lg:hidden">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="overflow-hidden border-brand-blue/15 shadow-card">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium leading-snug">
                    <span className="truncate">{user.full_name}</span>
                    {sessions[user.id] && user.is_active && (
                      <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-brand-blue" title="Ativo" />
                    )}
                  </p>
                  <p className="break-all text-xs text-muted-foreground">{user.email}</p>
                </div>
                <StatusBadgePremium active={getUserRole(user) === "admin"} activeLabel="Admin" inactiveLabel="Colaborador" />
              </div>
              <div className="flex flex-wrap gap-2">
                <StatusBadgePremium active={user.is_active} />
                <span className="text-xs text-muted-foreground">
                  Cadastro:{" "}
                  {new Date(user.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </span>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-2 border-t bg-muted/25 p-4 sm:flex-row">
              <Dialog
                open={roleDialogOpen && selectedUser?.id === user.id}
                onOpenChange={(open) => {
                  setRoleDialogOpen(open);
                  if (!open) setSelectedUser(null);
                }}
              >
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full sm:flex-1"
                    onClick={() => {
                      setSelectedUser(user);
                      setRoleDialogOpen(true);
                    }}
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Alterar papel
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90dvh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Alterar papel do usuário</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <p className="text-sm text-muted-foreground">
                      Usuário: <strong>{user.full_name}</strong> ({user.email})
                    </p>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Papel</label>
                      <Select
                        defaultValue={getUserRole(user)}
                        onValueChange={(value: "admin" | "student") => {
                          updateUserRole(user, value);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="student">Colaborador</SelectItem>
                          <SelectItem value="admin">Administrador</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              <Button
                variant={user.is_active ? "outline" : "default"}
                className="w-full sm:flex-1"
                onClick={() => toggleUserActive(user.id, user.is_active)}
              >
                {user.is_active ? (
                  <>
                    <UserX className="mr-2 h-4 w-4" />
                    Desativar acesso
                  </>
                ) : (
                  <>
                    <UserCheck className="mr-2 h-4 w-4" />
                    Ativar acesso
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        ))}
        {filteredUsers.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Nenhum usuário encontrado</p>
        ) : null}
      </div>

      <DataTablePremium className="hidden lg:block">
        <Table className="min-w-[600px]">
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Cadastro</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Nenhum usuário encontrado
                </TableCell>
              </TableRow>
            ) : (
              filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {user.full_name}
                      {sessions[user.id] && user.is_active && (
                        <div className="h-2 w-2 rounded-full bg-brand-blue" title="Ativo" />
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <StatusBadgePremium
                      active={getUserRole(user) === "admin"}
                      activeLabel="Admin"
                      inactiveLabel="Colaborador"
                    />
                  </TableCell>
                  <TableCell>
                    <StatusBadgePremium active={user.is_active} />
                  </TableCell>
                  <TableCell>
                    {new Date(user.created_at).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Dialog
                        open={roleDialogOpen && selectedUser?.id === user.id}
                        onOpenChange={(open) => {
                          setRoleDialogOpen(open);
                          if (!open) setSelectedUser(null);
                        }}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedUser(user);
                              setRoleDialogOpen(true);
                            }}
                          >
                            <Shield className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Alterar Papel do Usuário</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <p className="text-sm text-muted-foreground">
                              Usuário: <strong>{user.full_name}</strong> ({user.email})
                            </p>
                            <div className="space-y-2">
                              <label className="text-sm font-medium">Papel</label>
                              <Select
                                defaultValue={getUserRole(user)}
                                onValueChange={(value: "admin" | "student") => {
                                  updateUserRole(user, value);
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="student">Colaborador</SelectItem>
                                  <SelectItem value="admin">Administrador</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant={user.is_active ? "ghost" : "outline"}
                        size="sm"
                        onClick={() => toggleUserActive(user.id, user.is_active)}
                        title={user.is_active ? "Desativar usuário" : "Ativar usuário"}
                      >
                        {user.is_active ? (
                          <UserX className="h-4 w-4" />
                        ) : (
                          <UserCheck className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </DataTablePremium>
    </div>
  );
}
