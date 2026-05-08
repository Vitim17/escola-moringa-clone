import { Card, CardContent } from "@/components/ui/card";
import { Lock } from "lucide-react";
import { Link } from "react-router-dom";

interface PaywallProps {
  title?: string;
  description?: string;
}

export function Paywall({
  title = "Conteúdo indisponível para seu perfil",
  description = "Fale com o administrador para liberar o acesso a este conteúdo.",
}: PaywallProps) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-lg w-full border border-brand-blue/20 bg-gradient-card">
        <CardContent className="p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Lock className="h-8 w-8 text-primary" />
          </div>

          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-bold text-foreground">{title}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
          </div>

          <p className="text-xs text-muted-foreground">
            Já faz parte da sua empresa?{" "}
            <Link to="/escola/perfil" className="text-primary font-medium hover:underline">
              Verifique seu perfil corporativo
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
