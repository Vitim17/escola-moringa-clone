import imgManejoDaninhas from "@/assets/Manejo de plantas daninhas.jpeg";
import imgMentoria300 from "@/assets/Mentoria 300 toneladas.jpeg";
import imgMetodoMilionario from "@/assets/METODO MILIONARIO.jpeg";
import imgSilagem from "@/assets/SILAGEM.jpeg";
import imgAdubacaoAltasProdutividades from "@/assets/ADUBAÇÃO PARA ALTAS PRODUTIVIDADES.jpeg";
import imgAnaliseSolo from "@/assets/ANALISE DE SOLO.jpeg";
import imgColheitaArmazenamentoParte2 from "@/assets/COLHEITA E ARMAZENAMENTO PARTE 2.jpeg";
import imgColheitaArmazenamentoParte1 from "@/assets/COLHEITA E ARMAZENATMENTO PARTE 1.jpeg";
import imgContextualizacaoConhecimentoGeral from "@/assets/CONTEXTUALIZAÇÃO E CONHECIMENTO GERAL.jpeg";
import imgControlePragasDoencas from "@/assets/CONTROLE DE PRAGAS E DOENÇAS.jpeg";
import imgCultivoMoringa from "@/assets/CULTIVO DA MORINGA.jpeg";
import imgInoculanteIdealSilagem from "@/assets/INOCULANTE IDEAL PARA PROTEGER SUA SILAGEM.jpeg";
import imgInoculanteMoringa from "@/assets/INOCULANTE PARA MORINGA.jpeg";
import imgIntroducaoMoringa from "@/assets/INTRODUÇÃO A MORINGA.jpeg";
import imgMercadoPrecoComercializacao from "@/assets/MERCADO, PREÇO E COMERCIALIZAÇÃO.jpeg";
import imgProducaoConcentradosRacaoAnimal from "@/assets/PRODUÇÃO DE CONCENTRADOS PARA RAÇÃO ANIMAL.jpeg";
import imgProducaoFeno from "@/assets/PRODUÇÃO DE FENO.jpeg";
import imgRacaoAnimal from "@/assets/RAÇÃO ANIMAL.jpeg";

const professionalThumbByTitle: Array<{ match: string; image: string }> = [
  { match: "adubacao para altas produtividades", image: imgAdubacaoAltasProdutividades },
  { match: "analise de solo", image: imgAnaliseSolo },
  { match: "colheita e armazenamento parte 2", image: imgColheitaArmazenamentoParte2 },
  { match: "colheita e armazenatmento parte 1", image: imgColheitaArmazenamentoParte1 },
  { match: "colheita e armazenamento parte 1", image: imgColheitaArmazenamentoParte1 },
  { match: "contextualizacao e conhecimento geral", image: imgContextualizacaoConhecimentoGeral },
  { match: "controle de pragas e doencas", image: imgControlePragasDoencas },
  { match: "cultivo da moringa", image: imgCultivoMoringa },
  { match: "inoculante ideal para proteger sua silagem", image: imgInoculanteIdealSilagem },
  { match: "inoculante para moringa", image: imgInoculanteMoringa },
  { match: "introducao a moringa", image: imgIntroducaoMoringa },
  { match: "manejo de plantas daninhas", image: imgManejoDaninhas },
  { match: "mercado preco e comercializacao", image: imgMercadoPrecoComercializacao },
  { match: "producao de concentrados para racao animal", image: imgProducaoConcentradosRacaoAnimal },
  { match: "producao de feno", image: imgProducaoFeno },
  { match: "racao animal", image: imgRacaoAnimal },
  { match: "mentoria 300 toneladas", image: imgMentoria300 },
  { match: "metodo milionario", image: imgMetodoMilionario },
  { match: "silagem", image: imgSilagem },
];

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function getProfessionalVideoCover(title: string): string | null {
  const normalizedTitle = normalizeText(title);
  const found = professionalThumbByTitle.find((item) => normalizedTitle.includes(item.match));
  return found?.image ?? null;
}

