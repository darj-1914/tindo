import { MENSAGEM_ABERTURA } from "@/lib/dominio/perguntas";
import {
  normalizarPerfil,
  prontoParaRecomendar,
  quantidadeTratada,
} from "@/lib/dominio/perfil";
import { pesosParaAcao, ranquear } from "@/lib/dominio/recomendacao";
import type {
  AcaoRefinamento,
  Mensagem,
  PapelMensagem,
  Pergunta,
  PerfilPresenteado,
  RequisicaoChat,
  RespostaChat,
} from "@/lib/dominio/tipos";
import type { ProvedorIA } from "@/lib/ia/provider";

const AGRADECIMENTOS = ["Anotei", "Perfeito", "Boa", "Entendi", "Ótimo", "Show"];

const TEXTOS_REFINAMENTO: Record<AcaoRefinamento, (quem: string) => string> = {
  gostei: () => "Boa! Trouxe mais ideias no mesmo espírito.",
  "mais-criativo": () => "Deixei tudo um pouco mais criativo e fora do óbvio.",
  "gastar-menos": () => "Ajustei para opções mais econômicas.",
  "mais-sofisticado": () => "Elevei o nível: ideias mais sofisticadas.",
  "nao-combina": () => "Tirei essa opção e trouxe alternativas.",
  surpreenda: (quem) => `Fui para o lado inesperado — vamos surpreender ${quem}.`,
  "outras-opcoes": () => "Renovei a lista com novas opções.",
};

export function criarMensagem(papel: PapelMensagem, texto: string): Mensagem {
  return {
    id: crypto.randomUUID(),
    papel,
    texto,
    criadaEm: new Date().toISOString(),
  };
}

function encurtar(texto: string, limite = 70): string {
  const limpo = texto.trim().replace(/\s+/g, " ");

  return limpo.length > limite ? `${limpo.slice(0, limite - 1).trimEnd()}…` : limpo;
}

/** Deixa o primeiro caractere minúsculo apenas quando parece início de frase comum. */
function emCaixaDeFrase(texto: string): string {
  if (/^[A-ZÀ-Ý][a-zà-ÿ]/.test(texto)) {
    return texto.charAt(0).toLowerCase() + texto.slice(1);
  }

  return texto;
}

/** Reconhece a resposta da pessoa repetindo o que ela disse, para a conversa não soar genérica. */
function reconhecerResposta(resposta: string, indice: number): string {
  const eco = encurtar(resposta);

  if (eco.length === 0) {
    return "";
  }

  const palavra = AGRADECIMENTOS[indice % AGRADECIMENTOS.length];

  return `${palavra}, ${emCaixaDeFrase(eco)}.`;
}

/**
 * Monta a fala do assistente durante a coleta: ele repete o que entendeu e, em seguida,
 * faz a próxima pergunta — assim a pessoa sempre vê a pergunta na tela.
 */
function textoColeta(
  perfil: PerfilPresenteado,
  pergunta: Pergunta | null,
  mensagens: Mensagem[],
  jaConversou: boolean,
): string {
  if (!jaConversou) {
    return MENSAGEM_ABERTURA;
  }

  const ultimaResposta =
    [...mensagens].reverse().find((mensagem) => mensagem.papel === "usuario")?.texto ?? "";
  const abertura = reconhecerResposta(ultimaResposta, quantidadeTratada(perfil));

  if (!pergunta) {
    return abertura.length > 0 ? abertura : MENSAGEM_ABERTURA;
  }

  return abertura.length > 0 ? `${abertura} ${pergunta.texto}` : pergunta.texto;
}

function textoRecomendacao(
  perfil: PerfilPresenteado,
  acao: AcaoRefinamento | null,
  quantidade: number,
): string {
  const quem = perfil.relacao && perfil.relacao.length > 0 ? perfil.relacao : "essa pessoa";

  if (quantidade === 0) {
    return `Não achei nada que combinasse de verdade com ${quem}. Quer ajustar o orçamento ou contar mais algum detalhe?`;
  }

  if (acao && TEXTOS_REFINAMENTO[acao]) {
    return TEXTOS_REFINAMENTO[acao](quem);
  }

  return `Pronto! Com o que você me contou, separei ideias que combinam com ${quem}. Dá uma olhada:`;
}

export function normalizarRequisicao(bruto: unknown): RequisicaoChat {
  const dados = (typeof bruto === "object" && bruto !== null ? bruto : {}) as Record<string, unknown>;

  return {
    mensagens: Array.isArray(dados.mensagens) ? (dados.mensagens as Mensagem[]) : [],
    perfil: normalizarPerfil(dados.perfil),
    campoRespondido: typeof dados.campoRespondido === "string" ? (dados.campoRespondido as RequisicaoChat["campoRespondido"]) : null,
    acao: typeof dados.acao === "string" ? (dados.acao as AcaoRefinamento) : null,
    ideiasAnteriores: Array.isArray(dados.ideiasAnteriores)
      ? dados.ideiasAnteriores.filter((item): item is string => typeof item === "string")
      : [],
  };
}

/**
 * Resolve um turno da conversa: interpreta a resposta, decide o próximo passo e,
 * quando o perfil estiver pronto, gera e ranqueia as recomendações.
 */
export async function processarTurno(
  requisicao: RequisicaoChat,
  provedor: ProvedorIA,
): Promise<RespostaChat> {
  const perfilBase = normalizarPerfil(requisicao.perfil);
  const ideiasAnteriores = requisicao.ideiasAnteriores ?? [];

  if (requisicao.acao) {
    const ideias = await provedor.gerarIdeias({
      perfil: perfilBase,
      acao: requisicao.acao,
      ideiasAnteriores,
    });
    const recomendacoes = ranquear(ideias, perfilBase, pesosParaAcao(requisicao.acao));

    return {
      perfil: perfilBase,
      mensagem: criarMensagem(
        "assistente",
        textoRecomendacao(perfilBase, requisicao.acao, recomendacoes.length),
      ),
      pergunta: null,
      recomendacoes,
      etapa: "recomendando",
      provedor: provedor.nome,
      aviso: null,
    };
  }

  const jaConversou = requisicao.mensagens.some((mensagem) => mensagem.papel === "usuario");
  const { perfil, pergunta } = await provedor.analisar({
    mensagens: requisicao.mensagens,
    perfil: perfilBase,
    campoRespondido: requisicao.campoRespondido,
  });

  if (!prontoParaRecomendar(perfil)) {
    return {
      perfil,
      mensagem: criarMensagem(
        "assistente",
        textoColeta(perfil, pergunta, requisicao.mensagens, jaConversou),
      ),
      pergunta,
      recomendacoes: [],
      etapa: "coletando",
      provedor: provedor.nome,
      aviso: null,
    };
  }

  const ideias = await provedor.gerarIdeias({ perfil, acao: null, ideiasAnteriores });
  const recomendacoes = ranquear(ideias, perfil);

  return {
    perfil,
    mensagem: criarMensagem("assistente", textoRecomendacao(perfil, null, recomendacoes.length)),
    pergunta: null,
    recomendacoes,
    etapa: "recomendando",
    provedor: provedor.nome,
    aviso: null,
  };
}
