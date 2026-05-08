import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

interface RequireRoleProps {
  children: ReactElement;
  allowAdmin?: boolean;
  role: "tutor";
}

export default function RequireRole({ children, role, allowAdmin = true }: RequireRoleProps) {
  const { user, loading, isAdmin, profileRole, isTutorApproved, tutorRequestStatus, isProfileActive } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isProfileActive) return <Navigate to="/login" replace />;
  if (allowAdmin && isAdmin) return children;

  if (role === "tutor") {
    if (profileRole !== "tutor") return <Navigate to="/escola" replace />;
    if (!isTutorApproved) {
      return (
        <div className="min-h-[70vh] flex items-center justify-center p-6">
          <div className="max-w-md rounded-2xl border bg-card p-6 text-center">
            <h2 className="font-heading text-xl font-bold">Acesso de tutor pendente</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Seu perfil de tutor está em status <strong>{tutorRequestStatus ?? "none"}</strong>. Aguarde aprovação do administrador.
            </p>
          </div>
        </div>
      );
    }
  }

  return children;
}

