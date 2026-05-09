import { ReactNode, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressBarPremium } from "./ProgressBarPremium";

interface ModuleAccordionPremiumProps {
  index: number;
  title: string;
  description?: string | null;
  lessonCount: number;
  progressPercent: number;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function ModuleAccordionPremium({
  index,
  title,
  description,
  lessonCount,
  progressPercent,
  children,
  defaultOpen = false,
}: ModuleAccordionPremiumProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Card className="overflow-hidden border-border/60 bg-white/95 shadow-card ring-1 ring-brand-blue/[0.04] transition-shadow hover:shadow-lg hover:shadow-brand-blue/[0.06]">
      <CardContent className="p-0">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-3 p-3 text-left transition-colors hover:bg-slate-50/90 sm:p-4"
          aria-expanded={open}
        >
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Módulo {index}
            </p>
            <h4 className="mt-0.5 truncate font-heading text-base font-semibold tracking-tight text-foreground">{title}</h4>
            {description ? (
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground max-sm:line-clamp-1">
                {description}
              </p>
            ) : null}
            <p className="mt-2 text-xs font-medium text-muted-foreground">
              {lessonCount} {lessonCount === 1 ? "aula" : "aulas"}
            </p>
          </div>
          <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
            <ChevronDown className="h-5 w-5 shrink-0 text-brand-blue/70" aria-hidden />
          </motion.div>
        </button>
        <div className="px-3 pb-3 sm:px-4 sm:pb-4">
          <ProgressBarPremium value={progressPercent} />
        </div>
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="border-t border-border/50 bg-gradient-to-b from-slate-50/90 to-white/60"
            >
              <div className="space-y-2 p-3 sm:space-y-2.5 sm:p-4">{children}</div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
