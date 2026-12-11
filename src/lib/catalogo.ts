export type CampoBusca = "codigo" | "nome" | "fabricante";

function normalizar(valor: string) {
  return valor.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

export function filtrarPecas<T extends { codigo: string; codigo_original?: string; nome: string; fabricante: string | null }>(pecas: T[], campo: CampoBusca, termo: string): T[] {
  const busca = normalizar(termo);
  if (!busca) return pecas;
  return pecas.filter((peca) => campo === "codigo"
    ? normalizar(peca.codigo) === busca || normalizar(peca.codigo_original ?? "") === busca
    : normalizar(peca[campo] ?? "").includes(busca));
}

export function resumoCatalogo(pecas: { fabricante: string | null; categoria: string | null }[]) {
  return {
    total: pecas.length,
    fabricantes: new Set(pecas.map((p) => normalizar(p.fabricante ?? "")).filter(Boolean)).size,
    categorias: new Set(pecas.map((p) => normalizar(p.categoria ?? "")).filter(Boolean)).size,
  };
}

/** Fabricantes existentes no catálogo, em ordem alfabética, com a quantidade de peças de cada um. */
export function listarFabricantes(pecas: { fabricante: string | null }[]) {
  const mapa = new Map<string, { nome: string; total: number }>();
  for (const peca of pecas) {
    const nome = (peca.fabricante ?? "").trim();
    if (!nome) continue;
    const chave = normalizar(nome);
    const atual = mapa.get(chave);
    if (atual) atual.total += 1; else mapa.set(chave, { nome, total: 1 });
  }
  return [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** Filtro exato por fabricante (ignora maiúsculas e acentos). Sem fabricante escolhido, devolve tudo. */
export function filtrarPorFabricante<T extends { fabricante: string | null }>(pecas: T[], fabricante?: string): T[] {
  const alvo = normalizar(fabricante ?? "");
  return alvo ? pecas.filter((peca) => normalizar(peca.fabricante ?? "") === alvo) : pecas;
}
