import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

const toneClass = {
  light: "bg-background text-foreground",
  cream:
    "bg-[hsl(42_26%_97%)] text-foreground border-y border-[hsl(38_14%_88%)]/80",
  muted: "bg-secondary/70 text-foreground",
  forest:
    "bg-agro-green-dark text-primary-foreground [&_.text-muted-foreground]:text-primary-foreground/75 [&_.text-foreground]:text-primary-foreground [&_.landing-subtle]:text-primary-foreground/85 [&_.landing-lead]:text-primary-foreground/90",
} as const;

export type SectionTone = keyof typeof toneClass;

type SectionShellProps = {
  id?: string;
  tone?: SectionTone;
  className?: string;
  innerClassName?: string;
  children: ReactNode;
  /** Decorative soft glows (forest sections) */
  ornament?: boolean;
};

export function SectionShell({
  id,
  tone = "light",
  className,
  innerClassName,
  children,
  ornament = false,
}: SectionShellProps) {
  return (
    <section id={id} className={cn("relative overflow-hidden", toneClass[tone], className)}>
      {ornament && tone === "forest" ? (
        <>
          <div
            className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-accent/10 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-primary-foreground/5 blur-3xl"
            aria-hidden
          />
        </>
      ) : null}
      <div className={cn("container relative", innerClassName)}>{children}</div>
    </section>
  );
}
