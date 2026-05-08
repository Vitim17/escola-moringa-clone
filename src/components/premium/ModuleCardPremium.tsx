import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpenCheck } from "lucide-react";

interface ModuleCardPremiumProps {
  title: string;
  description?: string | null;
  index: number;
  lessonCount: number;
  children: ReactNode;
}

export function ModuleCardPremium({ title, description, index, lessonCount, children }: ModuleCardPremiumProps) {
  return (
    <Card className="border-border/60 bg-white/90 shadow-card">
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Módulo {index}</p>
            <h3 className="font-heading text-lg font-semibold">{title}</h3>
            {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
          </div>
          <Badge variant="outline" className="gap-1">
            <BookOpenCheck className="h-3.5 w-3.5" />
            {lessonCount} aula(s)
          </Badge>
        </div>
        {children}
      </CardContent>
    </Card>
  );
}
