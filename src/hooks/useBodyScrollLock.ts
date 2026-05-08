import { useEffect } from "react";

/** Bloqueia scroll do documento (ex.: drawer aberto). Restaura ao desmontar ou ao desbloquear. */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}
