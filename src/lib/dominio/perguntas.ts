import type { CampoPerfil, Pergunta, PerfilPresenteado, SugestaoResposta } from "./tipos";

export const MENSAGEM_ABERTURA = "Oi! Vou te ajudar a encontrar o presente certo.";

interface ModeloPergunta {
  texto: string;
  sugestoes: SugestaoResposta[];
}

const MODELOS: Record<CampoPerfil, ModeloPergunta> = {
  relacao: {
    texto: "Para começar: quem você quer presentear e qual é a sua relação com essa pessoa?",
    sugestoes: [
      { rotulo: "Namorada(o) ou esposa(o)", valor: "namorada ou esposo(a)" },
      { rotulo: "Mãe ou pai", valor: "mãe ou pai" },
      { rotulo: "Amigo(a)", valor: "amiga(o)" },
      { rotulo: "Irmã ou irmão", valor: "irmã ou irmão" },
      { rotulo: "Filha ou filho", valor: "filha ou filho" },
      { rotulo: "Colega de trabalho", valor: "colega de trabalho" },
    ],
  },
  ocasiao: {
    texto: "Qual é a ocasião do presente?",
    sugestoes: [
      { rotulo: "Aniversário", valor: "aniversário" },
      { rotulo: "Natal", valor: "natal" },
      { rotulo: "Dia dos Namorados", valor: "dia dos namorados" },
      { rotulo: "Formatura", valor: "formatura" },
      { rotulo: "Casamento", valor: "casamento" },
      { rotulo: "Só quero surpreender", valor: "surpresa sem data específica" },
    ],
  },
  orcamento: {
    texto: "Quanto você pretende investir nesse presente?",
    sugestoes: [
      { rotulo: "Até R$ 100", valor: "até R$ 100" },
      { rotulo: "R$ 100 a R$ 250", valor: "entre R$ 100 e R$ 250" },
      { rotulo: "R$ 250 a R$ 500", valor: "entre R$ 250 e R$ 500" },
      { rotulo: "R$ 500 a R$ 1.000", valor: "entre R$ 500 e R$ 1.000" },
      { rotulo: "Sem limite", valor: "sem limite" },
    ],
  },
  interesses: {
    texto:
      "O que essa pessoa gosta de fazer no tempo livre? Pode citar hobbies, temas e assuntos favoritos.",
    sugestoes: [
      { rotulo: "Viagens", valor: "viagens" },
      { rotulo: "Séries e filmes", valor: "séries e filmes" },
      { rotulo: "Gastronomia", valor: "gastronomia" },
      { rotulo: "Esportes e academia", valor: "esportes e academia" },
      { rotulo: "Tecnologia", valor: "tecnologia" },
      { rotulo: "Leitura", valor: "leitura" },
      { rotulo: "Música", valor: "música" },
      { rotulo: "Pets", valor: "pets" },
    ],
  },
  personalidade: {
    texto: "Como você descreveria a personalidade dessa pessoa?",
    sugestoes: [
      { rotulo: "Criativa", valor: "criativa" },
      { rotulo: "Caseira", valor: "caseira" },
      { rotulo: "Aventureira", valor: "aventureira" },
      { rotulo: "Prática", valor: "prática e objetiva" },
      { rotulo: "Sensível", valor: "sensível" },
      { rotulo: "Extrovertida", valor: "extrovertida" },
      { rotulo: "Romântica", valor: "romântica" },
    ],
  },
  preferenciasPresente: {
    texto: "Que tipo de presente costuma agradar mais essa pessoa?",
    sugestoes: [
      { rotulo: "Algo útil", valor: "algo útil e prático" },
      { rotulo: "Algo emocional", valor: "algo emocional e simbólico" },
      { rotulo: "Uma experiência", valor: "uma experiência para viver" },
      { rotulo: "Algo criativo", valor: "algo criativo e fora do óbvio" },
      { rotulo: "Algo personalizado", valor: "um item personalizado" },
    ],
  },
  restricoes: {
    texto:
      "Tem algo que essa pessoa não gosta ou já tem e não precisa ganhar de novo? Se não houver, é só pular.",
    sugestoes: [
      { rotulo: "Nada específico", valor: "sem restrições" },
      { rotulo: "Não gosta de doces", valor: "não gosta de doces ou chocolates" },
      { rotulo: "Já tem eletrônicos demais", valor: "já tem eletrônicos o suficiente" },
      { rotulo: "Prefere não ganhar roupas", valor: "prefere não ganhar roupas" },
      { rotulo: "Evitar itens de casa", valor: "evitar itens de casa e utilidades domésticas" },
    ],
  },
  faixaEtaria: {
    texto: "Qual a faixa etária dessa pessoa? Ajuda a calibrar as ideias.",
    sugestoes: [
      { rotulo: "Até 17 anos", valor: "até 17 anos" },
      { rotulo: "18 a 25 anos", valor: "18 a 25 anos" },
      { rotulo: "26 a 35 anos", valor: "26 a 35 anos" },
      { rotulo: "36 a 50 anos", valor: "36 a 50 anos" },
      { rotulo: "Acima de 50 anos", valor: "acima de 50 anos" },
    ],
  },
  estiloDeVida: {
    texto: "Como é o dia a dia dessa pessoa? Trabalha muito, estuda, treina, viaja bastante?",
    sugestoes: [
      { rotulo: "Trabalha muito", valor: "rotina de trabalho intensa" },
      { rotulo: "Estuda", valor: "rotina de estudos" },
      { rotulo: "Treina sempre", valor: "rotina de treinos" },
      { rotulo: "Viaja bastante", valor: "viaja com frequência" },
      { rotulo: "Fica mais em casa", valor: "prefere ficar em casa" },
    ],
  },
  observacoes: {
    texto: "Quer contar mais alguma coisa que ajude? Detalhes soltos ajudam muito.",
    sugestoes: [
      { rotulo: "Já sei mais ou menos", valor: "é isso por enquanto" },
    ],
  },
};

export function sugestoesDoCampo(campo: CampoPerfil): SugestaoResposta[] {
  return MODELOS[campo].sugestoes;
}

export function montarPergunta(campo: CampoPerfil, perfil: PerfilPresenteado): Pergunta {
  const modelo = MODELOS[campo];
  const referencia = perfil.relacao && perfil.relacao.length > 0 ? perfil.relacao : "essa pessoa";
  const texto = modelo.texto.replace("{relacao}", referencia);

  return {
    campo,
    texto,
    sugestoes: modelo.sugestoes,
  };
}
