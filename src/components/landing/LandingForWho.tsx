import { Sprout, Tractor, Shield, LineChart } from "lucide-react";

const profiles = [
  {
    icon: Sprout,
    title: "Começar do zero",
    desc: "Trilha desde o solo, sem atalhos que viram custo depois.",
  },
  {
    icon: Tractor,
    title: "Já cultivar moringa",
    desc: "Organizar manejo, colheita e mercado com método.",
  },
  {
    icon: Shield,
    title: "Mais segurança prática",
    desc: "Saber o próximo passo e onde buscar apoio (comunidade ou VIP).",
  },
  {
    icon: LineChart,
    title: "Acompanhar mercado",
    desc: "Contexto novo todo mês — preço, demanda e oportunidade.",
  },
];

export function LandingForWho() {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-5">
          <p className="landing-eyebrow text-muted-foreground">Para quem é</p>
          <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-[2rem] lg:text-3xl">
            Identifique o seu cenário
          </h2>
        </div>
        <p className="landing-subtle mt-4 max-w-xl lg:col-span-7 lg:mt-0 lg:justify-self-end lg:text-right">
          A Escola serve quem quer produzir com clareza — iniciante ou experiente. Um perfil costuma se destacar.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-0 divide-y divide-border/90 border-y border-border/90 sm:mt-12 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {profiles.map((p) => (
          <div key={p.title} className="flex gap-4 px-1 py-6 sm:px-4 sm:py-8 lg:flex-col lg:px-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/[0.06]">
              <p.icon className="h-5 w-5 text-primary" aria-hidden />
            </div>
            <div>
              <h3 className="font-heading text-base font-bold text-foreground">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-foreground/72">{p.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
