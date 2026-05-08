import { cn } from "@/lib/utils";

interface BrandMarkProps {
  collapsed?: boolean;
  className?: string;
  markClassName?: string;
  textClassName?: string;
  subtitle?: string;
}

export function BrandMark({
  collapsed = false,
  className,
  markClassName,
  textClassName,
  subtitle = "Corporate Learning",
}: BrandMarkProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-glow ring-1 ring-brand-blue/15",
          markClassName
        )}
      >
        <img
          src="/favicon%20v.a.png"
          alt="V.A Serviços Digitais"
          className="h-full w-full object-cover"
        />
      </div>
      {!collapsed && (
        <div className={cn("min-w-0", textClassName)}>
          <p className="truncate font-heading text-base font-bold leading-tight text-foreground">
            V.A Academy
          </p>
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {subtitle}
          </p>
        </div>
      )}
    </div>
  );
}
