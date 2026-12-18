import type {
  AcaoRefinamento,
  CriteriosPontuacao,
  IdeiaPresente,
  OpcaoBusca,
  PerfilPresenteado,
  RecomendacaoPresente,
  SeloRecomendacao,
} from "./tipos";

export type PesosPontuacao = Record<keyof CriteriosPontuacao, number>;

export const PESOS_PADRAO: PesosPontuacao = {
  personalidade: 0.25,
  interesses: 0.25,
  orcamento: 0.2,
  originalidade: 0.15,
  ocasiao: 0.1,
  disponibilidade: 0.05,
};

export const LIMITE_RECOMENDACOES = 8;

function normalizarPesos(pesos: PesosPontuacao): PesosPontuacao {
  const total = Object.values(pesos).reduce((soma, valor) => soma + valor, 0);

  if (total <= 0) {
    return PESOS_PADRAO;
  }

  return {
    personalidade: pesos.personalidade / total,
    interesses: pesos.interesses / total,
    orcamento: pesos.orcamento / total,
    originalidade: pesos.originalidade / total,
    ocasiao: pesos.ocasiao / total,
    disponibilidade: pesos.disponibilidade / total,
  };
}

export function pesosParaAcao(acao: AcaoRefinamento | null): PesosPontuacao {
  if (acao === "mais-criativo") {
    return normalizarPesos({
      personalidade: 0.2,
      interesses: 0.2,
      orcamento: 0.13,
      originalidade: 0.32,
      ocasiao: 0.1,
      disponibilidade: 0.05,
    });
  }

  if (acao === "gastar-menos") {
    return normalizarPesos({
      personalidade: 0.18,
      interesses: 0.18,
      orcamento: 0.39,
      originalidade: 0.12,
      ocasiao: 0.08,
      disponibilidade: 0.05,
    });
  }

  if (acao === "mais-sofisticado") {
    return normalizarPesos({
      personalidade: 0.28,
      interesses: 0.24,
      orcamento: 0.1,
      originalidade: 0.22,
      ocasiao: 0.11,
      disponibilidade: 0.05,
    });
  }

  if (acao === "surpreenda") {
    return normalizarPesos({
      personalidade: 0.18,
      interesses: 0.18,
      orcamento: 0.1,
      originalidade: 0.39,
      ocasiao: 0.1,
      disponibilidade: 0.05,
    });
  }

  return PESOS_PADRAO;
}

function limitar(valor: number): number {
  return Math.max(0, Math.min(100, valor));
}

export function calcularPontuacao(
  criterios: CriteriosPontuacao,
  pesos: PesosPontuacao,
): number {
  const normalizados = normalizarPesos(pesos);
  const bruto =
    limitar(criterios.personalidade) * normalizados.personalidade +
    limitar(criterios.interesses) * normalizados.interesses +
    limitar(criterios.orcamento) * normalizados.orcamento +
    limitar(criterios.originalidade) * normalizados.originalidade +
    limitar(criterios.ocasiao) * normalizados.ocasiao +
    limitar(criterios.disponibilidade) * normalizados.disponibilidade;

  return Math.round(bruto * 10) / 10;
}

export function filtrarPorOrcamento(
  ideias: IdeiaPresente[],
  perfil: PerfilPresenteado,
): IdeiaPresente[] {
  if (perfil.orcamentoMax === null || perfil.orcamentoMax <= 0) {
    return ideias;
  }

  const teto = perfil.orcamentoMax * 1.15;
  const dentro = ideias.filter((ideia) => ideia.precoMin <= teto);

  return dentro.length > 0 ? dentro : ideias;
}

function paraCentavos(valor: number): number {
  return Math.max(1, Math.round(valor));
}

function precoMedio(ideia: IdeiaPresente): number {
  return paraCentavos((ideia.precoMin + ideia.precoMax) / 2);
}

function comEspacosMais(termo: string): string {
  return encodeURIComponent(termo.trim()).replace(/%20/g, "+");
}

function comHifens(termo: string): string {
  return encodeURIComponent(termo.trim().replace(/\s+/g, "-"));
}

function montarOpcoesBusca(ideia: IdeiaPresente): OpcaoBusca[] {
  const termo = ideia.termoBusca.trim();

  if (termo.length === 0) {
    return [];
  }

  const google = { rotulo: "Google", url: `https://www.google.com/search?q=${comEspacosMais(termo)}` };

  if (ideia.tipo === "experiencia" || ideia.tipo === "servico") {
    return [
      google,
      {
        rotulo: "Mercado Livre",
        url: `https://lista.mercadolivre.com.br/${comHifens(termo)}`,
      },
    ];
  }

  return [
    {
      rotulo: "Mercado Livre",
      url: `https://lista.mercadolivre.com.br/${comHifens(termo)}`,
    },
    { rotulo: "Amazon", url: `https://www.amazon.com.br/s?k=${comEspacosMais(termo)}` },
    { rotulo: "Shopee", url: `https://shopee.com.br/search?keyword=${comEspacosMais(termo)}` },
    {
      rotulo: "Magalu",
      url: `https://www.magazineluiza.com.br/busca/${comEspacosMais(termo)}/`,
    },
    {
      rotulo: "Casas Bahia",
      url: `https://www.casasbahia.com.br/resultado-da-busca/?query=${comEspacosMais(termo)}`,
    },
    {
      rotulo: "Google Shopping",
      url: `https://www.google.com/search?q=${comEspacosMais(termo)}&tbm=shop`,
    },
  ];
}

export function ranquear(
  ideias: IdeiaPresente[],
  perfil: PerfilPresenteado,
  pesos: PesosPontuacao = PESOS_PADRAO,
): RecomendacaoPresente[] {
  const elegiveis = filtrarPorOrcamento(ideias, perfil);
  const pontuadas = elegiveis.map((ideia) => {
    return {
      ...ideia,
      opcoesBusca: montarOpcoesBusca(ideia),
      pontuacaoFinal: calcularPontuacao(ideia.criterios, pesos),
      selos: [] as SeloRecomendacao[],
    };
  });

  const ordenadas = [...pontuadas].sort((a, b) => b.pontuacaoFinal - a.pontuacaoFinal);
  const selecionadas = ordenadas.slice(0, LIMITE_RECOMENDACOES);

  return aplicarSelos(selecionadas);
}

function aplicarSelos(recomendacoes: RecomendacaoPresente[]): RecomendacaoPresente[] {
  if (recomendacoes.length === 0) {
    return recomendacoes;
  }

  const mapa = new Map<string, SeloRecomendacao[]>();
  const registrar = (id: string, selo: SeloRecomendacao) => {
    const atual = mapa.get(id) ?? [];
    mapa.set(id, [...atual, selo]);
  };

  registrar(recomendacoes[0].id, "mais-compativel");

  const maisOriginal = [...recomendacoes].sort(
    (a, b) => b.criterios.originalidade - a.criterios.originalidade,
  )[0];
  registrar(maisOriginal.id, "fora-do-obvio");

  const economica = [...recomendacoes].sort((a, b) => a.precoMax - b.precoMax)[0];
  registrar(economica.id, "opcao-economica");

  const custoBeneficio = [...recomendacoes].sort((a, b) => {
    const razaoA = a.pontuacaoFinal / precoMedio(a);
    const razaoB = b.pontuacaoFinal / precoMedio(b);

    return razaoB - razaoA;
  })[0];
  registrar(custoBeneficio.id, "melhor-custo-beneficio");

  const experiencia = recomendacoes
    .filter((item) => item.tipo === "experiencia")
    .sort((a, b) => b.pontuacaoFinal - a.pontuacaoFinal)[0];

  if (experiencia) {
    registrar(experiencia.id, "experiencia-especial");
  }

  return recomendacoes.map((item) => ({
    ...item,
    selos: mapa.get(item.id) ?? [],
  }));
}

export const ROTULO_SELO: Record<SeloRecomendacao, string> = {
  "mais-compativel": "Mais compatível",
  "experiencia-especial": "Experiência especial",
  "fora-do-obvio": "Fora do óbvio",
  "melhor-custo-beneficio": "Melhor custo-benefício",
  "opcao-economica": "Opção econômica",
};
