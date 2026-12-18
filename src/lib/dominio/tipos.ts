export type CampoPerfil =
  | "relacao"
  | "ocasiao"
  | "orcamento"
  | "faixaEtaria"
  | "personalidade"
  | "interesses"
  | "estiloDeVida"
  | "preferenciasPresente"
  | "restricoes"
  | "observacoes";

export interface PerfilPresenteado {
  relacao: string | null;
  ocasiao: string | null;
  orcamentoMin: number | null;
  orcamentoMax: number | null;
  faixaEtaria: string | null;
  personalidade: string[];
  interesses: string[];
  estiloDeVida: string[];
  preferenciasPresente: string[];
  restricoes: string[];
  observacoes: string | null;
  camposTratados: CampoPerfil[];
}

export type PapelMensagem = "usuario" | "assistente";

export interface Mensagem {
  id: string;
  papel: PapelMensagem;
  texto: string;
  criadaEm: string;
}

export interface SugestaoResposta {
  rotulo: string;
  valor: string;
}

export interface Pergunta {
  campo: CampoPerfil;
  texto: string;
  sugestoes: SugestaoResposta[];
}

export type TipoIdeia = "produto" | "experiencia" | "servico" | "personalizado";

export interface CriteriosPontuacao {
  personalidade: number;
  interesses: number;
  orcamento: number;
  originalidade: number;
  ocasiao: number;
  disponibilidade: number;
}

export interface IdeiaPresente {
  id: string;
  nome: string;
  descricao: string;
  justificativa: string;
  tipo: TipoIdeia;
  categoria: string;
  precoMin: number;
  precoMax: number;
  termoBusca: string;
  criterios: CriteriosPontuacao;
}

export type SeloRecomendacao =
  | "mais-compativel"
  | "experiencia-especial"
  | "fora-do-obvio"
  | "melhor-custo-beneficio"
  | "opcao-economica";

export interface OpcaoBusca {
  rotulo: string;
  url: string;
}

export interface RecomendacaoPresente extends IdeiaPresente {
  pontuacaoFinal: number;
  selos: SeloRecomendacao[];
  opcoesBusca: OpcaoBusca[];
}

export type AcaoRefinamento =
  | "gostei"
  | "mais-criativo"
  | "gastar-menos"
  | "mais-sofisticado"
  | "nao-combina"
  | "surpreenda"
  | "outras-opcoes";

export type TipoFeedback = "positivo" | "negativo";

export interface Feedback {
  idIdeia: string;
  tipo: TipoFeedback;
  acao: AcaoRefinamento | null;
  criadoEm: string;
}

export type EtapaConversa = "coletando" | "recomendando";

export interface RequisicaoChat {
  mensagens: Mensagem[];
  perfil: PerfilPresenteado;
  campoRespondido: CampoPerfil | null;
  acao: AcaoRefinamento | null;
  ideiasAnteriores: string[];
}

export interface RespostaChat {
  perfil: PerfilPresenteado;
  mensagem: Mensagem;
  pergunta: Pergunta | null;
  recomendacoes: RecomendacaoPresente[];
  etapa: EtapaConversa;
  provedor: string;
  aviso: string | null;
}
