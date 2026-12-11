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