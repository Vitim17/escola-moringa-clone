type LessonVisualStatus = "not-started" | "in-progress" | "completed";

interface LessonStatusBadgeProps {
  status: LessonVisualStatus;
}

const statusMap: Record<LessonVisualStatus, { label: string; dot: string; text: string; ring: string }> = {
  completed: {
    label: "Concluída",
    dot: "bg-emerald-500",
    text: "text-emerald-700",
    ring: "border-emerald-500/25 bg-emerald-500/8",
  },
  "in-progress": {
    label: "Em andamento",
    dot: "bg-[color:var(--brand-blue)]",
    text: "text-[color:var(--brand-blue)]",
    ring: "border-[color:var(--border-strong)] bg-[var(--surface-tinted)]",
  },
  "not-started": {
    label: "Não iniciada",
    dot: "bg-[color:var(--text-tertiary)]",
    text: "text-[color:var(--text-secondary)]",
    ring: "border-[color:var(--border-soft)] bg-[var(--surface-soft)]",
  },
};

export function LessonStatusBadge({ status }: LessonStatusBadgeProps) {
  const s = statusMap[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${s.ring} ${s.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden />
      {s.label}
    </span>
  );
}
