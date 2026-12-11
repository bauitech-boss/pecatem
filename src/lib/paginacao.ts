export const PECAS_POR_PAGINA = 25;

export function paginar<T>(itens: T[], solicitada: number) {
  const total = itens.length;
  const paginas = Math.max(1, Math.ceil(total / PECAS_POR_PAGINA));
  const pagina = Math.max(1, Math.min(paginas, Number.isFinite(solicitada) ? Math.trunc(solicitada) : 1));
  const offset = (pagina - 1) * PECAS_POR_PAGINA;
  return { pagina, paginas, total, inicio: total ? offset + 1 : 0, fim: Math.min(offset + PECAS_POR_PAGINA, total), itens: itens.slice(offset, offset + PECAS_POR_PAGINA) };
}

export function paginasVisiveis(pagina: number, total: number): (number | "reticencias")[] {
  const numeros = [...new Set([1, pagina - 1, pagina, pagina + 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const resultado: (number | "reticencias")[] = [];
  numeros.forEach((n, i) => {
    const anterior = numeros[i - 1];
    if (anterior !== undefined && n - anterior > 1) resultado.push("reticencias");
    resultado.push(n);
  });
  return resultado;
}