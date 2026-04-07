/** Scroll a âncora da landing (IDs em SectionShell / Index). Respeita prefers-reduced-motion. */
export function scrollToLandingSection(elementId: string) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}
