export type CampoBusca = "codigo" | "nome" | "fabricante";

function normalizar(valor: string) {
  return valor.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
}

/** Código comparável: sem acentos, maiúsculas, espaços, hífens, pontos, barras e sublinhados. */
export function normalizarCodigo(valor: string) {
  return normalizar(valor).replace(/[\s.\-_/\\]+/g, "");
}

/** Abaixo disso, a busca por código só aceita o código inteiro (evita "2Q" trazer metade do catálogo). */
export const MINIMO_CODIGO_PARCIAL = 3;

/**
 * Busca do catálogo.
 * - Código: ignora espaços, hífens, pontos e barras; aceita parte do código (3+ caracteres).
 *   Ordem: código igual, depois códigos que começam com o termo, depois os que só contêm.
 * - Nome e fabricante: cada palavra do termo precisa aparecer, em qualquer ordem.
 */
export function filtrarPecas<T extends { codigo: string; codigo_original?: string | null; nome: string; fabricante: string | null }>(pecas: T[], campo: CampoBusca, termo: string): T[] {
  if (!normalizar(termo)) return pecas;
  if (campo === "codigo") return filtrarPorCodigo(pecas, termo);
  const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
  return pecas.filter((peca) => {
    const alvo = normalizar(peca[campo] ?? "");
    return palavras.every((palavra) => alvo.includes(palavra));
  });
}

function filtrarPorCodigo<T extends { codigo: string; codigo_original?: string | null }>(pecas: T[], termo: string): T[] {
  const busca = normalizarCodigo(termo);
  if (!busca) return [];
  const parcial = busca.length >= MINIMO_CODIGO_PARCIAL;
  const nivel = (peca: T) => {
    const codigos = [peca.codigo, peca.codigo_original ?? ""].map(normalizarCodigo).filter(Boolean);
    if (codigos.some((c) => c === busca)) return 0;
    if (!parcial) return -1;
    if (codigos.some((c) => c.startsWith(busca))) return 1;
    if (codigos.some((c) => c.includes(busca))) return 2;
    return -1;
  };
  return pecas
    .map((peca, indice) => ({ peca, indice, nivel: nivel(peca) }))
    .filter((item) => item.nivel >= 0)
    .sort((a, b) => a.nivel - b.nivel || a.indice - b.indice)
    .map((item) => item.peca);
}

function escaparRegex(valor: string) {
  return valor.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Filtro por modelo: o modelo precisa aparecer como palavra inteira no nome da peça.
 * "Gol" traz Gol G5/G6/G7 e não Golf; "Fox" não traz CrossFox nem SpaceFox; "Tera" não traz "lateral".
 * Sem modelo escolhido, devolve tudo.
 */
export function filtrarPorModelo<T extends { nome: string }>(pecas: T[], modelo?: string): T[] {
  const alvo = normalizar(modelo ?? "");
  if (!alvo) return pecas;
  const palavraInteira = new RegExp(`(^|[^\\p{L}\\p{N}])${escaparRegex(alvo)}($|[^\\p{L}\\p{N}])`, "u");
  return pecas.filter((peca) => palavraInteira.test(normalizar(peca.nome)));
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
