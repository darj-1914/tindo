import { criarProvedorGemini } from "./gemini";
import { ProvedorHeuristico } from "./mock";
import type { ProvedorIA } from "./provider";

export type { ProvedorIA } from "./provider";

/**
 * Escolhe o provedor de IA do Tindô.
 *
 * Regras:
 * - `IA_PROVEDOR=heuristico` força a curadoria local (sem custo, sem chave).
 * - `IA_PROVEDOR=gemini` tenta o modelo em nuvem e cai para o heurístico se faltar chave.
 * - Sem a variável, usa o Gemini quando `GEMINI_API_KEY` existir; caso contrário, o heurístico.
 */
export function criarProvedorIA(): ProvedorIA {
  const solicitado = process.env.IA_PROVEDOR?.trim().toLowerCase();
  const temChave = Boolean(process.env.GEMINI_API_KEY?.trim());

  if (solicitado === "heuristico") {
    return new ProvedorHeuristico();
  }

  if (solicitado === "gemini" || temChave) {
    try {
      return criarProvedorGemini();
    } catch {
      return new ProvedorHeuristico();
    }
  }

  return new ProvedorHeuristico();
}

export { ProvedorHeuristico };
