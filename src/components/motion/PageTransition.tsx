import { type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { motionConfig } from "@/lib/motionVariants";

interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

export function PageTransition({ children, className }: PageTransitionProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={cn("min-w-0", className)}
      initial={reducedMotion ? false : { opacity: 0, y: 14, filter: "blur(3px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8, filter: "blur(2px)" }}
      transition={{
        duration: reducedMotion ? 0.01 : motionConfig.duration.slow,
        ease: motionConfig.easeOut,
      }}
    >
      {children}
    </motion.div>
  );
}
