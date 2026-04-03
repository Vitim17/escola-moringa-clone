/** Caminhos em public/ — encodeURIComponent garante URLs corretas com espaços e acentos */
const INSTITUTIONAL_IMAGES = [
  {
    file: "Curso e capacitação.jpeg",
    caption: "Curso e capacitação",
    alt: "Sala de aula com capacitação presencial e apresentação em telão — Escola Moringa",
  },
  {
    file: "Curso e capaciatação 2 .jpeg",
    caption: "Orientação prática no campo",
    alt: "Orientação técnica com produtor em ambiente rural — método aplicado na propriedade",
  },
  {
    file: "Dia de Campo em 2025 reuniu mais de 100 produtores na Nossa Fazenda Agromoringa em Parnaiba PI.jpeg",
    caption: "Dia de campo com produtores",
    alt: "Dia de campo com produtores sob tenda — comunidade e método no campo",
  },
] as const;

function publicImageSrc(file: string) {
  return `/${encodeURIComponent(file)}`;
}

export function LandingInstitutionalProof() {
  const [primary, secondaryA, secondaryB] = INSTITUTIONAL_IMAGES;

  return (
    <div className="mx-auto max-w-6xl">
      <header className="max-w-2xl">
        <p className="landing-eyebrow text-muted-foreground">Presença real</p>
        <h2 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl md:text-[2rem]">
          Formação viva, além da tela
        </h2>
        <p className="landing-subtle mt-3 text-foreground/80 sm:mt-4">
          Curso oficial, capacitações e dia de campo com produtores aplicando o método na prática.
        </p>
        <div className="brand-accent-rule mt-8" aria-hidden />
      </header>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-5 lg:grid-cols-12 lg:items-stretch">
        <figure className="group relative flex flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm ring-1 ring-black/[0.03] transition-shadow duration-300 lg:col-span-7 lg:hover:shadow-md">
          <div className="relative aspect-[4/3] w-full min-h-0 overflow-hidden bg-muted sm:aspect-[16/10] lg:aspect-auto lg:min-h-[16rem] lg:max-h-[min(32rem,70svh)] xl:min-h-[18rem]">
            <img
              src={publicImageSrc(primary.file)}
              alt={primary.alt}
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out motion-reduce:transition-none lg:group-hover:scale-[1.02]"
              loading="lazy"
              decoding="async"
            />
          </div>
          <figcaption className="border-t border-border/70 bg-card px-4 py-3 sm:px-5 sm:py-3.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/90">
              {primary.caption}
            </span>
          </figcaption>
        </figure>

        <div className="flex min-h-0 flex-col gap-4 lg:col-span-5 lg:gap-5">
          {[secondaryA, secondaryB].map((item) => (
            <figure
              key={item.file}
              className="group relative flex flex-none flex-col overflow-hidden rounded-xl border border-border/80 bg-card shadow-sm ring-1 ring-black/[0.03] transition-shadow duration-300 lg:flex-1 lg:hover:shadow-md"
            >
              <div className="relative aspect-[4/3] w-full min-h-0 overflow-hidden bg-muted sm:aspect-[16/10] lg:aspect-[16/11] lg:max-h-[15.5rem] lg:flex-1">
                <img
                  src={publicImageSrc(item.file)}
                  alt={item.alt}
                  className="h-full w-full object-cover object-center transition-transform duration-500 ease-out motion-reduce:transition-none lg:group-hover:scale-[1.02]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="border-t border-border/70 bg-card px-4 py-3 sm:px-5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary/90">
                  {item.caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
