import { CATALOGO_BASE, type ItemCatalogo } from "@/lib/dominio/catalogo";
import { aplicarResposta, proximoCampoPendente } from "@/lib/dominio/perfil";
import { montarPergunta } from "@/lib/dominio/perguntas";
import { correspondencias, contemAlgum } from "@/lib/dominio/texto";
import type { CriteriosPontuacao, IdeiaPresente, PerfilPresenteado } from "@/lib/dominio/tipos";
import type { EntradaAnalise, EntradaGeracao, ProvedorIA, ResultadoAnalise } from "./provider";

const PALAVRAS_INTERESSES: Record<string, string[]> = {
  viagens: ["viaj", "mochil", "trip", "passagem", "praia", "montanha", "intercambio"],
  gastronomia: ["gastronom", "cozinh", "receit", "restaurant", "vinho", "cerveja", "cafe", "doce"],
  esportes: ["corrid", "academia", "trein", "futebol", "surf", "bike", "bicicleta", "natac", "musculac", "esport", "luta"],
  tecnologia: ["tecnolog", "program", "eletronic", "gadget", "computador", "celular", "inteligencia artificial"],
  leitura: ["livr", "leit", "literatur", "harry potter", "fantasia", "romance", "quadrinho", "manga"],
  musica: ["music", "banda", "show", "guitarr", "violao", "cantor", "spotify", "violino", "piano"],
  pets: ["cachorr", "gato", "pet", "animais", "coelho", "passaro"],
  series: ["serie", "filme", "netflix", "cinema", "anime", "marvel", "star wars", "documentario"],
  games: ["game", "jogo", "playstation", "xbox", "nintendo", "videogame", "rpg"],
  arte: ["arte", "desenh", "pintur", "fotograf", "ilustr", "ceramic", "artesan"],
  "bem-estar": ["yoga", "meditac", "spa", "relax", "autocuidado", "skincare", "bem estar"],
  moda: ["moda", "roupa", "estilo", "sapato", "tenis", "bolsa"],
  decoracao: ["decora", "interior", "casa", "movel", "planta"],
  cursos: ["curso", "estud", "faculdade", "aprend", "idioma", "aula"],
};

const PALAVRAS_PERSONALIDADE: Record<string, string[]> = {
  criativa: ["criativ", "artistic", "inventiv", "imaginativ"],
  caseira: ["caseir", "quiet", "aconcheg", "tranquil", "family"],
  aventureira: ["aventureir", "adrenalina", "radical", "explor"],
  pratica: ["pratic", "objetiv", "organizad", "resolvedor"],
  sensivel: ["sensivel", "carinhos", "afetiv", "emotiv"],
  extrovertida: ["extrovert", "sociável", "sociavel", "animad", "comunicativ"],
  romantica: ["romantic", "apaixonad", "carente"],
  estudiosa: ["estudios", "curios", "leitor", "nerd", "intelectual"],
  competitiva: ["competitiv", "desafi", "meta", "disciplinad"],
  sofisticada: ["sofisticad", "elegante", "refinad", "chic"],
};

const PALAVRAS_ESTILO: Record<string, string[]> = {
  "trabalha muito": ["trabalha muito", "exaust", "sem tempo", "corrido", "sobrecarreg"],
  corrida: ["corre", "corrid", "maratona", "5k", "10k"],
  viagens: ["viaja", "viaja muito", "viagem frequente"],
  estudos: ["estuda", "faculdade", "pos graduacao", "mestrado"],
};

const PALAVRAS_RESTRICAO: Record<string, string[]> = {
  "não gosta de doces": ["nao gosta de doce", "nao curte doce", "evita acucar", "dieta"],
  "já tem muitos eletrônicos": ["ja tem eletronic", "nao precisa de eletronic", "tem tudo de tecnologia"],
  "evitar itens de casa": ["nao quer itens de casa", "evitar utilidade domestica"],
  "prefere não ganhar roupas": ["nao gosta de ganhar roupa", "evitar roupa"],
  "tem alergias": ["alergi", "intoleran"],
};

function juntarLista(itens: string[]): string {
  if (itens.length <= 1) {
    return itens[0] ?? "";
  }

  const ultimo = itens[itens.length - 1];

  return `${itens.slice(0, -1).join(", ")} e ${ultimo}`;
}

function unirUnicos(atual: string[], novos: string[]): string[] {
  const base = new Set(atual.map((item) => item.toLowerCase()));

  novos.forEach((item) => {
    if (!base.has(item.toLowerCase())) {
      base.add(item.toLowerCase());
    }
  });

  return Array.from(base);
}

function extrairPorDicionario(
  texto: string,
  dicionario: Record<string, string[]>,
): string[] {
  return Object.entries(dicionario)
    .filter(([, termos]) => contemAlgum(texto, termos))
    .map(([rotulo]) => rotulo);
}

function enriquecerPorTexto(perfil: PerfilPresenteado, texto: string): PerfilPresenteado {
  const interesses = extrairPorDicionario(texto, PALAVRAS_INTERESSES);
  const personalidade = extrairPorDicionario(texto, PALAVRAS_PERSONALIDADE);
  const estiloDeVida = extrairPorDicionario(texto, PALAVRAS_ESTILO);
  const restricoes = extrairPorDicionario(texto, PALAVRAS_RESTRICAO);
  const textoLongo = texto.trim().length > 90;

  return {
    ...perfil,
    interesses: unirUnicos(perfil.interesses, interesses),
    personalidade: unirUnicos(perfil.personalidade, personalidade),
    estiloDeVida: unirUnicos(perfil.estiloDeVida, estiloDeVida),
    restricoes: unirUnicos(perfil.restricoes, restricoes),
    observacoes: textoLongo ? texto.trim() : perfil.observacoes,
  };
}

function pontuarOrcamento(item: ItemCatalogo, perfil: PerfilPresenteado): number {
  const minimo = perfil.orcamentoMin;
  const maximo = perfil.orcamentoMax;

  if (maximo === null) {
    return 78;
  }

  if (item.precoMax <= maximo && (minimo === null || item.precoMax >= minimo)) {
    return 100;
  }

  if (item.precoMax <= maximo) {
    return 88;
  }

  if (item.precoMin <= maximo) {
    return 74;
  }

  return 34;
}

interface AvaliacaoItem {
  criterios: CriteriosPontuacao;
  motivos: string[];
}

function avaliarItem(item: ItemCatalogo, perfil: PerfilPresenteado): AvaliacaoItem {
  const interessesPerfil = [...perfil.interesses, ...perfil.estiloDeVida];
  const acertosInteresse = correspondencias(interessesPerfil, item.interesses);
  const acertosPersonalidade = correspondencias(perfil.personalidade, item.temperamentos);
  const acertosOcasiao = perfil.ocasiao
    ? correspondencias([perfil.ocasiao], item.ocasioes)
    : [];
  const conflitos = correspondencias(perfil.restricoes, [...item.interesses, ...item.temperamentos]);
  const motivos: string[] = [];

  let pontuacaoInteresses = 40;
  if (interessesPerfil.length === 0) {
    pontuacaoInteresses = 56;
  } else if (acertosInteresse.length > 0) {
    pontuacaoInteresses = Math.min(100, 64 + acertosInteresse.length * 12);
    motivos.push(`combina com o interesse por ${juntarLista(acertosInteresse)}`);
  }

  let pontuacaoPersonalidade = 55;
  if (acertosPersonalidade.length > 0) {
    pontuacaoPersonalidade = Math.min(100, 62 + acertosPersonalidade.length * 13);
    motivos.push(`dialoga com o jeito ${juntarLista(acertosPersonalidade)}`);
  }

  const pontuacaoOcasiao = acertosOcasiao.length > 0 ? 92 : 70;
  if (acertosOcasiao.length > 0 && perfil.ocasiao) {
    motivos.push(`faz sentido para ${perfil.ocasiao}`);
  }

  const pontuacaoOrcamento = pontuarOrcamento(item, perfil);
  if (pontuacaoOrcamento >= 88) {
    motivos.push("cabe bem no orçamento que você definiu");
  }

  if (conflitos.length > 0) {
    return {
      criterios: {
        personalidade: pontuacaoPersonalidade,
        interesses: Math.max(12, pontuacaoInteresses - 45),
        orcamento: pontuacaoOrcamento,
        originalidade: item.originalidade,
        ocasiao: pontuacaoOcasiao,
        disponibilidade: item.tipo === "experiencia" ? 84 : 92,
      },
      motivos: [`evita justamente o que não combina: ${juntarLista(conflitos)}`],
    };
  }

  return {
    criterios: {
      personalidade: pontuacaoPersonalidade,
      interesses: pontuacaoInteresses,
      orcamento: pontuacaoOrcamento,
      originalidade: item.originalidade,
      ocasiao: pontuacaoOcasiao,
      disponibilidade: item.tipo === "experiencia" ? 84 : 92,
    },
    motivos,
  };
}

function montarJustificativa(motivos: string[], item: ItemCatalogo): string {
  if (motivos.length === 0) {
    return `Uma aposta segura dentro de ${item.categoria.toLowerCase()} para agradar sem errar o tom.`;
  }

  return `Sugerido porque ${juntarLista(motivos)}.`;
}

export class ProvedorHeuristico implements ProvedorIA {
  readonly nome = "heuristico";
  readonly usaModeloExterno = false;

  async analisar({ mensagens, perfil, campoRespondido }: EntradaAnalise): Promise<ResultadoAnalise> {
    const ultimaUsuario = [...mensagens].reverse().find((mensagem) => mensagem.papel === "usuario");
    let atualizado = perfil;

    if (ultimaUsuario && campoRespondido) {
      atualizado = aplicarResposta(atualizado, campoRespondido, ultimaUsuario.texto);
    }

    if (ultimaUsuario && ultimaUsuario.texto.trim().length > 0) {
      atualizado = enriquecerPorTexto(atualizado, ultimaUsuario.texto);
    }

    const campo = proximoCampoPendente(atualizado);
    const pergunta = campo ? montarPergunta(campo, atualizado) : null;

    return { perfil: atualizado, pergunta };
  }

  async gerarIdeias({ perfil, ideiasAnteriores }: EntradaGeracao): Promise<IdeiaPresente[]> {
    const disponiveis = CATALOGO_BASE.filter((item) => !ideiasAnteriores.includes(item.id));
    const base = disponiveis.length >= 5 ? disponiveis : CATALOGO_BASE;

    return base.map((item) => {
      const avaliacao = avaliarItem(item, perfil);

      return {
        id: item.id,
        nome: item.nome,
        descricao: item.descricao,
        justificativa: montarJustificativa(avaliacao.motivos, item),
        tipo: item.tipo,
        categoria: item.categoria,
        precoMin: item.precoMin,
        precoMax: item.precoMax,
        termoBusca: item.termoBusca,
        criterios: avaliacao.criterios,
      };
    });
  }
}
