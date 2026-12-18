import {
  aplicarResposta,
  interpretarOrcamento,
  normalizarPerfil,
  proximoCampoPendente,
} from "@/lib/dominio/perfil";
import { montarPergunta } from "@/lib/dominio/perguntas";
import type { IdeiaPresente, PerfilPresenteado, TipoIdeia } from "@/lib/dominio/tipos";
import type { EntradaAnalise, EntradaGeracao, ProvedorIA, ResultadoAnalise } from "./provider";

const MODELO_PADRAO = "gemini-3.5-flash-lite";
// Usados quando o modelo principal está sobrecarregado (erros 429/5xx).
const MODELOS_RESERVA = ["gemini-flash-lite-latest", "gemini-flash-latest"];
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

const INSTRUCAO_INTERPRETACAO = [
  "Você é o motor de interpretação do Tindô, um assistente brasileiro de escolha de presentes.",
  "Leia a conversa e devolva o que descobriu sobre o presenteado.",
  "Regras:",
  "- Nunca invente informação que não apareceu na conversa.",
  "- Só preencha um campo quando houver informação real sobre ele; caso contrário, deixe null ou lista vazia.",
  "- personalidade, interesses, estiloDeVida, preferenciasPresente e restricoes são listas curtas, em minúsculas.",
  "- orcamentoTexto é o texto bruto do orçamento, como 'entre 100 e 300'.",
  "Formato da resposta:",
  '{"perfil":{"relacao":null,"ocasiao":null,"faixaEtaria":null,"personalidade":[],"interesses":[],"estiloDeVida":[],"preferenciasPresente":[],"restricoes":[],"observacoes":null},"orcamentoTexto":null}',
  "Responda apenas com o JSON, sem comentários.",
].join("\n");

const INSTRUCAO_IDEIAS = [
  "Você é o motor de geração de ideias do Tindô, um assistente brasileiro de escolha de presentes.",
  "Com base no perfil, gere ideias de presente que realmente combinem com a pessoa.",
  "Regras:",
  "- Gere entre 8 e 10 ideias variadas, misturando produto, experiencia, servico e personalizado.",
  "- Evite o óbvio repetido: perfume, relógio e chocolate só se forem realmente a melhor escolha.",
  "- A justificativa é curta e cita a característica do perfil que foi considerada.",
  "- precoMin e precoMax são estimativas realistas em reais para o mercado brasileiro.",
  "- termoBusca é o texto que o usuário usaria para procurar essa ideia em um marketplace.",
  "- criterios são notas inteiras de 0 a 100 para personalidade, interesses, orcamento, originalidade, ocasiao e disponibilidade.",
  "- Nunca invente nome de loja, link ou disponibilidade específica.",
  "Formato da resposta:",
  '{"ideias":[{"nome":"","descricao":"","justificativa":"","tipo":"produto","categoria":"","precoMin":0,"precoMax":0,"termoBusca":"","criterios":{"personalidade":0,"interesses":0,"orcamento":0,"originalidade":0,"ocasiao":0,"disponibilidade":0}}]}',
  "O campo tipo deve ser exatamente um de: produto, experiencia, servico, personalizado.",
  "Responda apenas com o JSON, sem comentários.",
].join("\n");

function extrairJson(texto: string): unknown {
  const semCerca = texto
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const inicio = semCerca.search(/[[{]/);

  if (inicio < 0) {
    throw new Error("Resposta sem JSON identificável.");
  }

  return JSON.parse(semCerca.slice(inicio));
}

const TIPOS_IDEIA: TipoIdeia[] = ["produto", "experiencia", "servico", "personalizado"];

function textoOu(valor: unknown, padrao: string): string {
  return typeof valor === "string" && valor.trim().length > 0 ? valor.trim() : padrao;
}

function valorNumerico(valor: unknown): number | null {
  const numero = typeof valor === "number" ? valor : Number(valor);

  return Number.isFinite(numero) ? numero : null;
}

function notaCriterio(valor: unknown): number {
  const numero = valorNumerico(valor);

  if (numero === null) {
    return 60;
  }

  return Math.max(0, Math.min(100, Math.round(numero)));
}

/** Mescla o que o modelo extraiu sem apagar o que a conversa já havia revelado. */
function mesclarPerfil(atual: PerfilPresenteado, extraido: PerfilPresenteado): PerfilPresenteado {
  const escolherLista = (nova: string[], antiga: string[]) => (nova.length > 0 ? nova : antiga);

  return {
    relacao: extraido.relacao ?? atual.relacao,
    ocasiao: extraido.ocasiao ?? atual.ocasiao,
    orcamentoMin: extraido.orcamentoMin ?? atual.orcamentoMin,
    orcamentoMax: extraido.orcamentoMax ?? atual.orcamentoMax,
    faixaEtaria: extraido.faixaEtaria ?? atual.faixaEtaria,
    personalidade: escolherLista(extraido.personalidade, atual.personalidade),
    interesses: escolherLista(extraido.interesses, atual.interesses),
    estiloDeVida: escolherLista(extraido.estiloDeVida, atual.estiloDeVida),
    preferenciasPresente: escolherLista(extraido.preferenciasPresente, atual.preferenciasPresente),
    restricoes: escolherLista(extraido.restricoes, atual.restricoes),
    observacoes: extraido.observacoes ?? atual.observacoes,
    camposTratados: atual.camposTratados,
  };
}

/** Converte o retorno do modelo em uma ideia válida; descarta o que não der para usar. */
function normalizarIdeia(bruta: unknown, indice: number): IdeiaPresente | null {
  if (typeof bruta !== "object" || bruta === null) {
    return null;
  }

  const dados = bruta as Record<string, unknown>;
  const nome = textoOu(dados.nome, "");

  if (nome.length === 0) {
    return null;
  }

  const criterios = (dados.criterios ?? {}) as Record<string, unknown>;
  const tipo = TIPOS_IDEIA.includes(dados.tipo as TipoIdeia) ? (dados.tipo as TipoIdeia) : "produto";
  const precoMin = Math.max(0, Math.round(valorNumerico(dados.precoMin) ?? 0));
  const precoMax = Math.max(precoMin, Math.round(valorNumerico(dados.precoMax) ?? precoMin));

  return {
    id: `gemini-${indice}`,
    nome,
    descricao: textoOu(dados.descricao, nome),
    justificativa: textoOu(dados.justificativa, ""),
    tipo,
    categoria: textoOu(dados.categoria, "Presentes"),
    precoMin,
    precoMax,
    termoBusca: textoOu(dados.termoBusca, nome),
    criterios: {
      personalidade: notaCriterio(criterios.personalidade),
      interesses: notaCriterio(criterios.interesses),
      orcamento: notaCriterio(criterios.orcamento),
      originalidade: notaCriterio(criterios.originalidade),
      ocasiao: notaCriterio(criterios.ocasiao),
      disponibilidade: notaCriterio(criterios.disponibilidade),
    },
  };
}

const STATUS_TRANSITORIOS = new Set([429, 500, 502, 503, 504]);
const TENTATIVAS = 3;

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function criarProvedor(modelos: string[], chave: string) {
  async function chamarUmModelo(
    modelo: string,
    instrucao: string,
    conteudo: string,
  ): Promise<unknown> {
    let resposta!: Response;

    for (let tentativa = 0; tentativa < TENTATIVAS; tentativa += 1) {
      resposta = await fetch(`${ENDPOINT}/${modelo}:generateContent?key=${chave}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instrucao }] },
          contents: [{ role: "user", parts: [{ text: conteudo }] }],
          generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
        }),
      });

      if (resposta.ok || !STATUS_TRANSITORIOS.has(resposta.status)) {
        break;
      }

      // Instabilidade momentânea do provedor: espera e tenta de novo.
      await esperar(600 * (tentativa + 1));
    }

    if (!resposta.ok) {
      throw new Error(`Falha na chamada do provedor de IA (${resposta.status}).`);
    }

    const dados = (await resposta.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const texto = dados.candidates?.[0]?.content?.parts?.map((parte) => parte.text ?? "").join("");

    if (!texto) {
      throw new Error("Resposta vazia do provedor de IA.");
    }

    return extrairJson(texto);
  }

  // Tenta o modelo principal e, se ele estiver indisponível, os reservas.
  async function chamar(instrucao: string, conteudo: string): Promise<unknown> {
    let ultimoErro: unknown = null;

    for (const modelo of modelos) {
      try {
        return await chamarUmModelo(modelo, instrucao, conteudo);
      } catch (erro) {
        ultimoErro = erro;
      }
    }

    throw ultimoErro instanceof Error ? ultimoErro : new Error("Falha na chamada do provedor de IA.");
  }

  function descreverConversa(mensagens: EntradaAnalise["mensagens"], perfil: PerfilPresenteado): string {
    const historico = mensagens
      .map((mensagem) => `${mensagem.papel === "usuario" ? "Usuário" : "Assistente"}: ${mensagem.texto}`)
      .join("\n");

    return [
      "Perfil atual (JSON):",
      JSON.stringify(perfil),
      "",
      "Conversa até agora:",
      historico,
    ].join("\n");
  }

  return {
    nome: `gemini:${modelos[0]}`,
    usaModeloExterno: true,

    async analisar({ mensagens, perfil, campoRespondido }: EntradaAnalise): Promise<ResultadoAnalise> {
      const ultimaResposta =
        [...mensagens].reverse().find((mensagem) => mensagem.papel === "usuario")?.texto ?? "";
      let atualizado = perfil;

      try {
        const dados = (await chamar(INSTRUCAO_INTERPRETACAO, descreverConversa(mensagens, perfil))) as {
          perfil?: Record<string, unknown>;
          orcamentoTexto?: string | null;
        };
        const extraido = normalizarPerfil({ ...(dados.perfil ?? {}), ...dados });
        const intervalo =
          typeof dados.orcamentoTexto === "string" && dados.orcamentoTexto.trim().length > 0
            ? interpretarOrcamento(dados.orcamentoTexto)
            : null;

        atualizado = mesclarPerfil(perfil, extraido);

        if (intervalo?.max != null) {
          atualizado = {
            ...atualizado,
            orcamentoMin: intervalo.min,
            orcamentoMax: intervalo.max,
          };
        }
      } catch {
        // Se o modelo falhar, seguimos com o que a conversa já havia revelado.
      }

      if (campoRespondido && ultimaResposta.length > 0) {
        atualizado = aplicarResposta(atualizado, campoRespondido, ultimaResposta);
      }

      const campo = proximoCampoPendente(atualizado);

      return {
        perfil: atualizado,
        pergunta: campo ? montarPergunta(campo, atualizado) : null,
      };
    },

    async gerarIdeias({ perfil, acao, ideiasAnteriores }: EntradaGeracao): Promise<IdeiaPresente[]> {
      const conteudo = [
        "Perfil do presenteado (JSON):",
        JSON.stringify(perfil),
        acao ? `Ajuste pedido pelo usuário: ${acao}.` : "",
        ideiasAnteriores.length > 0
          ? `Já foram sugeridas estas ideias, proponha outras: ${ideiasAnteriores.join(", ")}.`
          : "",
      ]
        .filter((linha) => linha.length > 0)
        .join("\n");
      const dados = (await chamar(INSTRUCAO_IDEIAS, conteudo)) as { ideias?: unknown[] } | unknown[];
      const lista = Array.isArray(dados) ? dados : (dados.ideias ?? []);

      return lista
        .map((item, indice) => normalizarIdeia(item, indice))
        .filter((ideia): ideia is IdeiaPresente => ideia !== null)
        .slice(0, 10);
    },
  };
}

export function criarProvedorGemini(): ProvedorIA {
  const chave = process.env.GEMINI_API_KEY;

  if (!chave) {
    throw new Error("GEMINI_API_KEY não configurada.");
  }

  const principal = process.env.GEMINI_MODELO?.trim() || MODELO_PADRAO;
  const modelos = [principal, ...MODELOS_RESERVA.filter((modelo) => modelo !== principal)];

  return criarProvedor(modelos, chave);
}
