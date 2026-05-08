interface ProgressBarPremiumProps {
  value: number;
}

export function ProgressBarPremium({ value }: ProgressBarPremiumProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="space-y-1.5">
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-purple transition-all duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground">{clamped}% concluído</p>
    </div>
  );
}
