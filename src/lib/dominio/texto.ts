export function normalizarTexto(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function contemAlgum(texto: string, termos: string[]): boolean {
  const alvo = normalizarTexto(texto);

  return termos.some((termo) => alvo.includes(normalizarTexto(termo)));
}

export function correspondencias(itensPerfil: string[], tagsItem: string[]): string[] {
  const tagsNormalizadas = tagsItem.map((tag) => normalizarTexto(tag));

  return itensPerfil.filter((item) => {
    const itemNormalizado = normalizarTexto(item);

    return tagsNormalizadas.some(
      (tag) => tag.includes(itemNormalizado) || itemNormalizado.includes(tag),
    );
  });
}

export function taxaCorrespondencia(itensPerfil: string[], tagsItem: string[]): number {
  if (itensPerfil.length === 0 || tagsItem.length === 0) {
    return 0;
  }

  return correspondencias(itensPerfil, tagsItem).length / Math.min(itensPerfil.length, tagsItem.length);
}
