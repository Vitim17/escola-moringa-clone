import { Badge } from "@/components/ui/badge";

type LessonVisualStatus = "not-started" | "in-progress" | "completed";

interface LessonStatusBadgeProps {
  status: LessonVisualStatus;
}

export function LessonStatusBadge({ status }: LessonStatusBadgeProps) {
  if (status === "completed") {
    return (
      <Badge className="border border-brand-cyan/30 bg-brand-cyan/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-blue">
        Concluída
      </Badge>
    );
  }
  if (status === "in-progress") {
    return (
      <Badge variant="outline" className="border-brand-blue/25 text-[10px] font-semibold uppercase tracking-wide">
        Em andamento
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="text-[10px] font-semibold uppercase tracking-wide">
      Não iniciada
    </Badge>
  );
}
