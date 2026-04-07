/** Checkout Cakto — planos da Escola Moringa */
export const CAKTO_PLAN_BASIC = "https://pay.cakto.com.br/33pyxkf_823679";
export const CAKTO_PLAN_VIP = "https://pay.cakto.com.br/3eu5prs_834707";

export function caktoPlanUrl(plan: "basic" | "vip", email?: string | null): string {
  const base = plan === "basic" ? CAKTO_PLAN_BASIC : CAKTO_PLAN_VIP;
  if (!email) return base;
  return `${base}?email=${encodeURIComponent(email)}`;
}
