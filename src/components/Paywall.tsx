import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Crown, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

interface PaywallProps {
  title?: string;
  description?: string;
}

export function Paywall({
  title = "Conteúdo exclusivo para assinantes",
  description = "Assine um plano para acessar todos os cursos, vídeos e livros eletrônicos da Escola Moringa.",
}: PaywallProps) {
  const { user } = useAuth();

  const basicLink = user
    ? `https://pay.cakto.com.br/33pyxkf_823679?email=${encodeURIComponent(user.email ?? "")}`
    : "/auth?mode=signup";
  const vipLink = user
    ? `https://pay.cakto.com.br/3eu5prs_834707?email=${encodeURIComponent(user.email ?? "")}`
    : "/auth?mode=signup";

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="max-w-lg w-full border-2 border-dashed border-primary/30 bg-gradient-to-br from-primary/5 to-amber-500/5">
        <CardContent className="p-8 text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Lock className="h-8 w-8 text-primary" />
          </div>

          <div className="space-y-2">
            <h2 className="font-heading text-2xl font-bold text-foreground">{title}</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
          </div>

          <div className="space-y-3 pt-2">
            <a
              href={basicLink}
              target={user ? "_blank" : undefined}
              rel={user ? "noopener noreferrer" : undefined}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-primary text-primary-foreground font-semibold py-3 px-4 hover:opacity-90 transition-opacity"
            >
              <Crown className="h-4 w-4" />
              Plano Básico — R$ 37,00/mês
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={vipLink}
              target={user ? "_blank" : undefined}
              rel={user ? "noopener noreferrer" : undefined}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold py-3 px-4 hover:opacity-90 transition-opacity"
            >
              <Sparkles className="h-4 w-4" />
              Plano VIP — R$ 97,00/mês
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <p className="text-xs text-muted-foreground">
            Já assinou?{" "}
            <Link to="/dashboard/matricula" className="text-primary font-medium hover:underline">
              Verifique sua matrícula
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
