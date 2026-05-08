import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function TutorProfile() {
  const { user, profileRole, tutorRequestStatus, isTutorApproved } = useAuth();
  return (
    <Card>
      <CardContent className="p-6 space-y-3">
        <h2 className="font-heading text-xl font-bold">Perfil do Tutor</h2>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> {profileRole ?? "não definido"}</p>
        <div className="flex items-center gap-2">
          <strong>Status:</strong>
          <Badge variant={isTutorApproved ? "default" : "secondary"}>{tutorRequestStatus ?? "none"}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}

