/**
 * Design system: Framer Motion variants (premium SaaS).
 * Duração 0.18–0.28s; easing easeOut/easeInOut.
 * Respeita prefers-reduced-motion via useReducedMotion() nos componentes.
 */

export const motionConfig = {
  duration: { fast: 0.18, normal: 0.22, slow: 0.28 },
  easeOut: [0, 0, 0.2, 1],
  easeInOut: [0.4, 0, 0.2, 1],
} as const;

export const fadeIn = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: motionConfig.duration.normal, ease: motionConfig.easeOut },
};

export const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: motionConfig.duration.normal, ease: motionConfig.easeOut },
};

export const fadeInVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
};

export const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

export const staggerItem = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

/** Hover: leve lift + sombra (use em whileHover com reduced motion check) */
export const hoverLift = {
  rest: { y: 0, boxShadow: "0 1px 2px 0 rgb(0 0 0 / 0.05)" },
  hover: { y: -2, boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)" },
  transition: { duration: motionConfig.duration.fast, ease: motionConfig.easeOut },
};

/** Press (tap) - scale leve */
export const press = {
  scale: 0.98,
  transition: { duration: motionConfig.duration.fast },
};

/** Page transition sutil */
export const pageTransition = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: motionConfig.duration.slow, ease: motionConfig.easeInOut },
};

/** Skeleton / list placeholder */
export const skeletonPulse = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
  },
};
