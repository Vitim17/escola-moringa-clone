/**
 * Motion design Enterprise Digital Intelligence.
 * Duração 0.18–0.28s; easing easeOut / easeInOut.
 * Respeita prefers-reduced-motion via useReducedMotionSafe().
 */

import { useReducedMotion as useFramerReducedMotion } from "framer-motion";

export const motionConfig = {
  duration: { fast: 0.18, normal: 0.22, slow: 0.28 },
  easeOut: [0, 0, 0.2, 1] as const,
  easeInOut: [0.4, 0, 0.2, 1] as const,
};

/** Retorna true se o usuário prefere menos movimento. Use para desativar animações. */
export function useReducedMotionSafe(): boolean {
  return useFramerReducedMotion() ?? false;
}

/** Transition segura: durações mínimas quando reduced motion. */
export function useSafeTransition() {
  const reduced = useReducedMotionSafe();
  return reduced
    ? { duration: 0.01 }
    : { duration: motionConfig.duration.normal, ease: motionConfig.easeOut };
}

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

export const hoverLift = {
  rest: { y: 0 },
  hover: { y: -2 },
  transition: { duration: motionConfig.duration.fast, ease: motionConfig.easeOut },
};

export const press = {
  scale: 0.98,
  transition: { duration: motionConfig.duration.fast },
};

export const modalScale = {
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.98 },
  transition: { duration: motionConfig.duration.normal, ease: motionConfig.easeInOut },
};

export const pageTransition = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: motionConfig.duration.slow, ease: motionConfig.easeInOut },
};
