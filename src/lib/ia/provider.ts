import type {
  AcaoRefinamento,
  CampoPerfil,
  IdeiaPresente,
  Mensagem,
  Pergunta,
  PerfilPresenteado,
} from "@/lib/dominio/tipos";

export interface EntradaAnalise {
  mensagens: Mensagem[];
  perfil: PerfilPresenteado;
  campoRespondido: CampoPerfil | null;
}

export interface ResultadoAnalise {
  perfil: PerfilPresenteado;
  pergunta: Pergunta | null;
}

export interface EntradaGeracao {
  perfil: PerfilPresenteado;
  acao: AcaoRefinamento | null;
  ideiasAnteriores: string[];
}

export interface ProvedorIA {
  readonly nome: string;
  readonly usaModeloExterno: boolean;
  analisar(entrada: EntradaAnalise): Promise<ResultadoAnalise>;
  gerarIdeias(entrada: EntradaGeracao): Promise<IdeiaPresente[]>;
}
