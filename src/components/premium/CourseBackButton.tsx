import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/** Botão secundário premium — não compete com o CTA “Continuar assistindo”. */
export function CourseBackButton() {
  return (
    <Link
      to="/escola/cursos"
      aria-label="Voltar para lista de cursos"
      className="inline-flex items-center gap-2 rounded-2xl border border-brand-blue/20 bg-white/95 px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm shadow-slate-900/[0.06] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-brand-blue/40 hover:bg-white hover:shadow-md hover:shadow-brand-blue/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue/25 focus-visible:ring-offset-2"
    >
      <ArrowLeft className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden />
      Voltar
    </Link>
  );
}
