import type { CampoPerfil, PerfilPresenteado } from "./tipos";

export const ROTEIRO_ESSENCIAL: CampoPerfil[] = [
  "relacao",
  "ocasiao",
  "orcamento",
  "interesses",
  "personalidade",
  "preferenciasPresente",
  "restricoes",
];

export const CAMPOS_COMPLEMENTARES: CampoPerfil[] = [
  "faixaEtaria",
  "estiloDeVida",
  "observacoes",
];

export const CAMPOS_LISTA: CampoPerfil[] = [
  "interesses",
  "personalidade",
  "estiloDeVida",
  "preferenciasPresente",
  "restricoes",
];

export function criarPerfilVazio(): PerfilPresenteado {
  return {
    relacao: null,
    ocasiao: null,
    orcamentoMin: null,
    orcamentoMax: null,
    faixaEtaria: null,
    personalidade: [],
    interesses: [],
    estiloDeVida: [],
    preferenciasPresente: [],
    restricoes: [],
    observacoes: null,
    camposTratados: [],
  };
}

function paraTexto(valor: unknown): string | null {
  if (typeof valor !== "string") {
    return null;
  }

  const limpo = valor.trim();

  return limpo.length > 0 ? limpo : null;
}

function paraLista(valor: unknown): string[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  return valor
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
}

function paraCampos(valor: unknown): CampoPerfil[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  return valor.filter((item): item is CampoPerfil => typeof item === "string");
}

function paraNumero(valor: unknown): number | null {
  if (typeof valor === "number" && Number.isFinite(valor)) {
    return valor;
  }

  if (typeof valor === "string") {
    const convertido = Number(valor.replace(",", "."));

    return Number.isFinite(convertido) ? convertido : null;
  }

  return null;
}

export function normalizarPerfil(bruto: unknown): PerfilPresenteado {
  const base = criarPerfilVazio();

  if (typeof bruto !== "object" || bruto === null) {
    return base;
  }

  const dados = bruto as Record<string, unknown>;

  return {
    relacao: paraTexto(dados.relacao),
    ocasiao: paraTexto(dados.ocasiao),
    orcamentoMin: paraNumero(dados.orcamentoMin),
    orcamentoMax: paraNumero(dados.orcamentoMax),
    faixaEtaria: paraTexto(dados.faixaEtaria),
    personalidade: paraLista(dados.personalidade),
    interesses: paraLista(dados.interesses),
    estiloDeVida: paraLista(dados.estiloDeVida),
    preferenciasPresente: paraLista(dados.preferenciasPresente),
    restricoes: paraLista(dados.restricoes),
    observacoes: paraTexto(dados.observacoes),
    camposTratados: paraCampos(dados.camposTratados),
  };
}

export function proximoCampoPendente(perfil: PerfilPresenteado): CampoPerfil | null {
  const pendente = ROTEIRO_ESSENCIAL.find((campo) => !perfil.camposTratados.includes(campo));

  return pendente ?? null;
}

export function prontoParaRecomendar(perfil: PerfilPresenteado): boolean {
  return ROTEIRO_ESSENCIAL.every((campo) => perfil.camposTratados.includes(campo));
}

export function quantidadeTratada(perfil: PerfilPresenteado): number {
  return ROTEIRO_ESSENCIAL.filter((campo) => perfil.camposTratados.includes(campo)).length;
}

export function separarEmItens(texto: string): string[] {
  return texto
    .split(/[,;/\n]+|\se\s|\sou\s/gi)
    .map((item) => item.trim().replace(/^[-•*]\s*/, ""))
    .filter((item) => item.length > 1);
}

function converterValorMonetario(token: string): number | null {
  const compacto = token.replace(/r\$\s?/gi, "").replace(/\s/g, "");

  if (/^\d{1,3}(\.\d{3})+$/.test(compacto)) {
    return Number(compacto.replace(/\./g, ""));
  }

  if (/^\d{1,3}(,\d{3})+$/.test(compacto)) {
    return Number(compacto.replace(/,/g, ""));
  }

  const decimal = compacto.replace(",", ".");
  const convertido = Number(decimal);

  if (!Number.isFinite(convertido) || convertido <= 0) {
    return null;
  }

  return convertido;
}

export function interpretarOrcamento(texto: string): {
  min: number | null;
  max: number | null;
} {
  const normalizado = texto.toLowerCase();

  if (/(sem limite|tanto faz|nao sei|não sei|aberto|flexivel|flexível)/.test(normalizado)) {
    return { min: null, max: null };
  }

  const tokens = normalizado.match(/\d{1,3}(?:[.,]\d{3})*(?:[.,]\d+)?/g) ?? [];
  const valores = tokens
    .map((token) => converterValorMonetario(token))
    .filter((valor): valor is number => valor !== null);

  if (valores.length === 0) {
    return { min: null, max: null };
  }

  if (valores.length === 1) {
    const unico = Math.round(valores[0]);

    return { min: Math.max(1, Math.round(unico * 0.5)), max: unico };
  }

  const ordenados = [...valores].map((valor) => Math.round(valor)).sort((a, b) => a - b);

  return { min: ordenados[0], max: ordenados[ordenados.length - 1] };
}

export function aplicarResposta(
  perfil: PerfilPresenteado,
  campo: CampoPerfil,
  texto: string,
): PerfilPresenteado {
  const limpo = texto.trim();
  const camposTratados = perfil.camposTratados.includes(campo)
    ? perfil.camposTratados
    : [...perfil.camposTratados, campo];
  const atualizado: PerfilPresenteado = { ...perfil, camposTratados };

  if (campo === "orcamento") {
    const intervalo = interpretarOrcamento(limpo);

    return { ...atualizado, orcamentoMin: intervalo.min, orcamentoMax: intervalo.max };
  }

  if (campo === "observacoes") {
    return { ...atualizado, observacoes: limpo.length > 0 ? limpo : perfil.observacoes };
  }

  if (CAMPOS_LISTA.includes(campo)) {
    const itens = separarEmItens(limpo);
    const campoLista = campo as keyof Pick<
      PerfilPresenteado,
      "interesses" | "personalidade" | "estiloDeVida" | "preferenciasPresente" | "restricoes"
    >;

    return { ...atualizado, [campoLista]: itens };
  }

  const campoTexto = campo as keyof Pick<
    PerfilPresenteado,
    "relacao" | "ocasiao" | "faixaEtaria"
  >;

  return { ...atualizado, [campoTexto]: limpo.length > 0 ? limpo : atualizado[campoTexto] };
}

export function formatarReais(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(valor);
}

export function faixaDePrecoTexto(minimo: number, maximo: number): string {
  if (minimo <= 0 || maximo <= 0) {
    return "Valor variável";
  }

  if (Math.abs(maximo - minimo) < 1) {
    return formatarReais(maximo);
  }

  return `${formatarReais(minimo)} a ${formatarReais(maximo)}`;
}

export function resumoOrcamento(perfil: PerfilPresenteado): string {
  const min = perfil.orcamentoMin;
  const max = perfil.orcamentoMax;

  if (min === null && max === null) {
    return "Sem limite definido";
  }

  if (max !== null && min !== null) {
    return `${formatarReais(min)} a ${formatarReais(max)}`;
  }

  if (max !== null) {
    return `até ${formatarReais(max)}`;
  }

  return `a partir de ${formatarReais(min as number)}`;
}
