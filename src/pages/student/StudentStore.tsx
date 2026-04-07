import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Leaf, Package, Sprout, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import peleteImg from "@/assets/Pelete.jpg";
import sementeImg from "@/assets/Semente_de_moringa.jpg";
import silagemImg from "@/assets/Silagem.jpg";

type StoreCategory = "sementes" | "pelete" | "silagem";

interface Product {
  id: string;
  weight: string;
  name: string;
  oldPrice: string;
  currentPrice: string;
  category: StoreCategory;
  checkoutUrl?: string;
}

interface CategoryVisual {
  title: string;
  description: string;
  image: string;
  objectPosition?: string;
}

const categories: Array<{ id: StoreCategory; label: string; icon: typeof Sprout }> = [
  { id: "sementes", label: "Sementes", icon: Sprout },
  { id: "pelete", label: "Pelete", icon: Leaf },
  { id: "silagem", label: "Silagem", icon: Package },
];

const products: Product[] = [
  { id: "sementes-100g", weight: "100 G", name: "Semente de Moringa", oldPrice: "R$ 247,00", currentPrice: "R$ 189,90", category: "sementes", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45525453373623:1" },
  { id: "sementes-1kg", weight: "1 KG", name: "Semente de Moringa", oldPrice: "R$ 690,00", currentPrice: "R$ 490,00", category: "sementes", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45525453439159:1" },
  { id: "sementes-2kg", weight: "2 KG", name: "Semente de Moringa", oldPrice: "R$ 1.119,00", currentPrice: "R$ 899,00", category: "sementes", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45525453668535:1" },
  { id: "sementes-9kg", weight: "9 KG", name: "Semente de Moringa", oldPrice: "R$ 5.200,00", currentPrice: "R$ 3.150,00", category: "sementes", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45525454520503:1" },
  { id: "sementes-17kg", weight: "17 KG", name: "Semente de Moringa", oldPrice: "R$ 9.900,00", currentPrice: "R$ 5.950,00", category: "sementes", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45525454618807:1" },

  { id: "pelete-1kg", weight: "1 KG", name: "Pelete de Moringa", oldPrice: "R$ 150,00", currentPrice: "R$ 127,00", category: "pelete", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45699818651831:1" },
  { id: "pelete-2kg", weight: "2 KG", name: "Pelete de Moringa", oldPrice: "R$ 300,00", currentPrice: "R$ 150,00", category: "pelete", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45699819864247:1" },
  { id: "pelete-5kg", weight: "5 KG", name: "Pelete", oldPrice: "R$ 750,00", currentPrice: "R$ 375,00", category: "pelete", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45725773267127:1" },
  { id: "pelete-10kg", weight: "10 KG", name: "Pelete", oldPrice: "R$ 1.500,00", currentPrice: "R$ 750,00", category: "pelete", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45712157573303:1" },
  { id: "pelete-25kg", weight: "25 KG", name: "Pelete", oldPrice: "R$ 3.750,00", currentPrice: "R$ 1.875,00", category: "pelete", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45712157769911:1" },
  { id: "pelete-50kg", weight: "50 KG", name: "Pelete", oldPrice: "R$ 7.500,00", currentPrice: "R$ 3.750,00", category: "pelete", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45712158032055:1" },
  { id: "pelete-100kg", weight: "100 KG", name: "Pelete", oldPrice: "R$ 15.000,00", currentPrice: "R$ 7.500,00", category: "pelete", checkoutUrl: "https://agro-moringa.myshopify.com/cart/45712158818487:1" },
];

const categoryVisuals: Record<StoreCategory, CategoryVisual> = {
  sementes: {
    title: "Sementes",
    description: "Base genetica e ponto de partida para um plantio estrategico, produtivo e padronizado no metodo Agromoringa.",
    image: sementeImg,
    objectPosition: "center 42%",
  },
  pelete: {
    title: "Pelete",
    description: "Produto processado com foco em praticidade operacional, conservacao e performance no uso tecnico no campo.",
    image: peleteImg,
    objectPosition: "center 42%",
  },
  silagem: {
    title: "Silagem",
    description: "Operacao de armazenamento e logistica para escalar alimentacao e manejo com mais seguranca e eficiencia.",
    image: silagemImg,
    objectPosition: "center 56%",
  },
};

const WHATSAPP_BASE = "https://wa.me/558981497979";

function buildWhatsappLink(message: string) {
  return `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
}

function productBudgetMessage(product: Product) {
  return `Olá! Quero solicitar um orçamento para o produto ${product.name} - ${product.weight} da Loja Agromoringa.`;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={cn("h-4 w-4", className)}>
      <path d="M20.52 3.48A11.88 11.88 0 0 0 12.08 0C5.48 0 .1 5.36.1 11.95c0 2.1.55 4.16 1.59 5.97L0 24l6.27-1.64a11.94 11.94 0 0 0 5.8 1.49h.01c6.6 0 11.97-5.36 11.97-11.95 0-3.19-1.25-6.19-3.53-8.42Zm-8.44 18.35a9.92 9.92 0 0 1-5.06-1.39l-.36-.22-3.72.97 1-3.62-.24-.37a9.86 9.86 0 0 1-1.54-5.24c0-5.48 4.47-9.94 9.97-9.94 2.66 0 5.16 1.03 7.04 2.91a9.86 9.86 0 0 1 2.93 7.03c0 5.48-4.47 9.94-9.98 9.94Zm5.46-7.44c-.3-.15-1.78-.88-2.06-.98-.27-.1-.47-.15-.67.15-.2.3-.77.98-.95 1.18-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.74-1.64-2.04-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.5 1.7.64.72.23 1.37.2 1.88.12.57-.08 1.78-.73 2.03-1.44.25-.71.25-1.32.17-1.44-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

function CategoryTabs({
  activeCategory,
  onSelect,
}: {
  activeCategory: StoreCategory;
  onSelect: (category: StoreCategory) => void;
}) {
  return (
    <div
      className="grid w-full grid-cols-1 gap-2 rounded-2xl border border-border/70 bg-card/70 p-2 backdrop-blur min-[420px]:grid-cols-3 sm:inline-flex sm:w-auto sm:flex-wrap"
      role="tablist"
      aria-label="Categorias da Loja Agromoringa"
    >
      {categories.map((category) => {
        const Icon = category.icon;
        const isActive = category.id === activeCategory;
        return (
          <button
            key={category.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`category-panel-${category.id}`}
            onClick={() => onSelect(category.id)}
            className={cn(
              "relative flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto sm:text-sm",
              isActive
                ? "bg-[#123326] text-[#e8cf86] shadow-md"
                : "bg-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {category.label}
            {isActive && (
              <motion.span
                layoutId="store-category-active-pill"
                className="absolute inset-0 -z-10 rounded-xl border border-[#1f5a42]/50"
                transition={{ type: "spring", stiffness: 360, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

function ProductCard({
  product,
  reducedMotion,
  index,
}: {
  product: Product;
  reducedMotion: boolean;
  index: number;
}) {
  const budgetUrl = buildWhatsappLink(productBudgetMessage(product));

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
      transition={reducedMotion ? undefined : { duration: 0.24, delay: index * 0.04, ease: [0, 0, 0.2, 1] }}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      className="group relative overflow-hidden rounded-2xl border border-[#2a6b4f]/40 bg-gradient-to-br from-[#0e261d] via-[#123326] to-[#184531] p-4 shadow-[0_10px_30px_rgba(10,40,28,0.22)] sm:p-5"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(232,207,134,0.14),transparent_42%)]" />
      <div className="relative space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d9c089]">{product.weight}</p>
            <h3 className="mt-1 font-heading text-base font-bold text-white sm:text-lg">{product.name}</h3>
          </div>
          <span className="rounded-full border border-[#e8cf86]/40 bg-[#e8cf86]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f4dfa1]">
            Oferta
          </span>
        </div>

        <div className="space-y-1">
          <p className="text-sm text-white/65 line-through">{product.oldPrice}</p>
          <p className="font-heading text-2xl font-bold leading-none text-[#f4dfa1] sm:text-3xl">{product.currentPrice}</p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          {product.checkoutUrl ? (
            <Button
              asChild
              className="w-full rounded-xl bg-[#e8cf86] text-[#0e261d] hover:bg-[#f3dc98] focus-visible:ring-[#e8cf86]/60"
            >
              <a href={product.checkoutUrl} target="_blank" rel="noopener noreferrer">
                Comprar agora
              </a>
            </Button>
          ) : null}
          <Button
            asChild
            variant="outline"
            className="w-full rounded-xl border-[#5ea07f]/45 bg-[#113325]/20 text-[#def5e7] hover:bg-[#1a4a36]/45 hover:text-white"
          >
            <a href={budgetUrl} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon />
              Solicitar orçamento
            </a>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

export default function StudentStore() {
  const reducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<StoreCategory>("sementes");

  const filteredProducts = useMemo(
    () => products.filter((product) => product.category === activeCategory),
    [activeCategory]
  );
  const activeVisual = categoryVisuals[activeCategory];
  const categoryBudgetMessage =
    activeCategory === "silagem"
      ? "Olá! Quero solicitar um orçamento de silagem da Loja Agromoringa."
      : "Olá! Quero solicitar um orçamento da Loja Agromoringa.";
  const categoryBudgetUrl = buildWhatsappLink(categoryBudgetMessage);

  return (
    <section className="-mx-1 space-y-5 sm:space-y-8">
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 10 }}
        animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-[#2a6b4f]/30 bg-gradient-to-r from-[#0f2b20] via-[#143628] to-[#1a4a36] p-4 text-white shadow-xl sm:p-8"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(232,207,134,0.24),transparent_36%)]" />
        <div className="relative">
          <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#e8cf86]/35 bg-[#e8cf86]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#e8cf86]">
            <Sparkles className="h-3.5 w-3.5" />
            Curadoria Agromoringa
          </p>
          <h2 className="font-heading text-xl font-bold sm:text-3xl md:text-4xl">Loja Agromoringa</h2>
          <p className="mt-3 max-w-3xl text-sm text-white/85 sm:text-base">
            Produtos selecionados para aplicar no campo os aprendizados da Escola Moringa, com padrao profissional para cultivo e operacao.
          </p>
        </div>
      </motion.div>

      <div className="space-y-5">
        <CategoryTabs activeCategory={activeCategory} onSelect={setActiveCategory} />

        <AnimatePresence mode="wait">
          <motion.article
            key={`visual-${activeCategory}`}
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={reducedMotion ? undefined : { duration: 0.24, ease: [0, 0, 0.2, 1] }}
            className="relative overflow-hidden rounded-2xl border border-[#2a6b4f]/30 shadow-[0_10px_30px_rgba(10,40,28,0.18)]"
          >
            <img
              src={activeVisual.image}
              alt={`Imagem da categoria ${activeVisual.title}`}
              className="h-56 w-full object-cover [filter:brightness(0.72)_contrast(1.05)_saturate(0.92)] sm:h-64"
              style={{ objectPosition: activeVisual.objectPosition ?? "center" }}
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#061812]/86 via-[#061812]/60 to-[#061812]/22 sm:from-[#061812]/82 sm:via-[#061812]/60 sm:to-[#061812]/22" />
            <div className="absolute inset-0 p-4 sm:p-7">
              <div className="max-w-2xl rounded-xl bg-black/15 p-1.5" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.45)" }}>
                <p className="inline-flex rounded-full border border-[#e8cf86]/40 bg-[#e8cf86]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#e8cf86]">
                  Aplicacao em campo
                </p>
                <h3 className="mt-3 font-heading text-xl font-bold text-white sm:text-3xl">{activeVisual.title}</h3>
                <p className="mt-2 text-sm text-white/85 sm:text-base">{activeVisual.description}</p>
                <Button
                  asChild
                  className="mt-4 min-h-[44px] rounded-xl bg-[#25D366] text-[#073921] hover:bg-[#32dd75]"
                >
                  <a href={categoryBudgetUrl} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="h-4 w-4" />
                    Solicitar orçamento
                  </a>
                </Button>
                {activeCategory === "silagem" ? (
                  <p className="mt-3 text-sm text-white/85">
                    Solicite condicoes, volume e disponibilidade diretamente com nossa equipe.
                  </p>
                ) : null}
              </div>
            </div>
          </motion.article>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {activeCategory === "silagem" ? (
            <motion.div
              key="silagem-empty"
              id="category-panel-silagem"
              role="tabpanel"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {[1, 2, 3].map((card) => (
                <div
                  key={card}
                  className="rounded-2xl border border-dashed border-[#2a6b4f]/40 bg-gradient-to-br from-[#0f2b20]/95 to-[#173d2e]/95 p-6 text-white shadow-[0_8px_24px_rgba(10,40,28,0.18)]"
                >
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#d9c089]">Silagem</p>
                  <h3 className="mt-2 font-heading text-xl font-bold">Produtos de silagem em breve</h3>
                  <p className="mt-3 text-sm text-white/75">
                    Esta categoria esta sendo preparada com os mesmos criterios tecnicos e de performance do metodo Agromoringa.
                  </p>
                  <Button
                    asChild
                    className="mt-5 w-full rounded-xl bg-[#25D366] text-[#073921] hover:bg-[#32dd75]"
                  >
                    <a href={buildWhatsappLink("Olá! Quero solicitar um orçamento de silagem da Loja Agromoringa.")} target="_blank" rel="noopener noreferrer">
                      <WhatsAppIcon className="h-4 w-4" />
                      Solicitar orçamento
                    </a>
                  </Button>
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key={activeCategory}
              id={`category-panel-${activeCategory}`}
              role="tabpanel"
              aria-live="polite"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
              className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
            >
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  reducedMotion={Boolean(reducedMotion)}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
