import type { LucideIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export type FaqItem = { q: string; a: string };

type TrustItem = {
  icon: LucideIcon;
  title: string;
  desc: string;
};

type LandingObjectionsProps = {
  trustItems: TrustItem[];
  faqItems: FaqItem[];
};

export function LandingObjections({ trustItems, faqItems }: LandingObjectionsProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="text-center lg:text-left">
        <p className="landing-eyebrow text-muted-foreground">Objeções e segurança</p>
        <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-4xl">
          Transparência antes de assinar
        </h2>
        <p className="landing-subtle mx-auto mt-3 max-w-2xl lg:mx-0">
          Regras claras à esquerda; dúvidas frequentes à direita — menos caixa sobre caixa.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground/55">Ao assinar</h3>
          <ul className="mt-5 space-y-0 divide-y divide-border/80 border-t border-border/80">
            {trustItems.map((item) => (
              <li key={item.title} className="flex gap-4 py-5">
                <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <p className="mt-1 text-sm leading-snug text-foreground/70">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-foreground/55">
            Oferta paralela do IARTHUR sem assinatura:{" "}
            <a
              href="https://iagromoringa.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline-offset-2 hover:underline"
            >
              iagromoringa.vercel.app
            </a>
            . Não substitui curso, comunidade nem atualizações da Escola.
          </p>
        </div>

        <div className="lg:col-span-8">
          <h3 className="sr-only">Perguntas frequentes</h3>
          <Accordion type="single" collapsible className="w-full">
            {faqItems.map((item, i) => (
              <AccordionItem
                key={item.q}
                value={`faq-${i}`}
                className="border-b border-border/80 py-0 data-[state=open]:pb-1"
              >
                <AccordionTrigger className="py-4 text-left font-heading text-[0.9375rem] font-semibold leading-snug text-foreground hover:no-underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:py-5 sm:text-base">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 pr-2 text-sm leading-relaxed text-foreground/75 sm:text-[0.9375rem]">
                  {item.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
