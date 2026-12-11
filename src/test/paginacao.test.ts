import { describe, expect, it } from "vitest";
import { paginar, paginasVisiveis } from "@/lib/paginacao";
import { filtrarPecas, resumoCatalogo } from "@/lib/catalogo";

describe("paginação de peças", () => {
  const itens = Array.from({ length: 1001 }, (_, i) => ({ codigo: `P-${i + 1}`, nome: `Peça ${i + 1}`, fabricante: i === 1000 ? "Última" : "Marca", categoria: "Categoria" }));
  it("limita cada página a 25 e informa intervalo e total", () => {
    expect(paginar(itens, 1)).toMatchObject({ inicio: 1, fim: 25, total: 1001, paginas: 41 });
    expect(paginar(itens, 1).itens).toHaveLength(25);
    expect(paginar(itens, 2)).toMatchObject({ inicio: 26, fim: 50 });
    expect(paginar(itens, 41)).toMatchObject({ inicio: 1001, fim: 1001 });
    expect(paginar(itens, 41).itens).toEqual([itens[1000]]);
  });
  it("filtra o catálogo completo antes de paginar sem mudar o resumo", () => {
    const encontrados = filtrarPecas(itens, "fabricante", "Última");
    expect(paginar(encontrados, 1)).toMatchObject({ total: 1, paginas: 1, itens: [itens[1000]] });
    expect(resumoCatalogo(itens)).toEqual({ total: 1001, fabricantes: 2, categorias: 1 });
  });
  it("limita páginas inválidas e trata listas vazias", () => {
    expect(paginar(itens, 999).pagina).toBe(41);
    expect(paginar(itens, -1).pagina).toBe(1);
    expect(paginar(itens, NaN).pagina).toBe(1);
    expect(paginar([], 4)).toMatchObject({ inicio: 0, fim: 0, pagina: 1, paginas: 1, itens: [] });
  });
  it("mostra primeira, última, vizinhas e reticências sem listar todas", () => {
    expect(paginasVisiveis(20, 40)).toEqual([1, "reticencias", 19, 20, 21, "reticencias", 40]);
    expect(paginasVisiveis(1, 40)).toEqual([1, 2, "reticencias", 40]);
    expect(paginasVisiveis(3, 3)).toEqual([1, 2, 3]);
  });
});