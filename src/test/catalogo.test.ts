import { describe, expect, it } from "vitest";
import { filtrarPecas, resumoCatalogo, listarFabricantes, filtrarPorFabricante } from "@/lib/catalogo";

const pecas = [
  { codigo: "FO-4521", nome: "Filtro de óleo", fabricante: "Bosch", categoria: "Filtros" },
  { codigo: "PF-1180", nome: "Pastilha de freio", fabricante: "Fras-le", categoria: "Freios" },
  { codigo: "VL-3302", nome: "Vela de ignição", fabricante: "Bosch", categoria: "Ignição" },
];
describe("Busca do catálogo", () => {
  it("busca parte do nome sem diferenciar acentos ou maiúsculas", () => {
    expect(filtrarPecas(pecas, "nome", " OLEO ").map((p) => p.codigo)).toEqual(["FO-4521"]);
  });
  it("busca por fabricante", () => {
    expect(filtrarPecas(pecas, "fabricante", "bosch").map((p) => p.codigo)).toEqual(["FO-4521", "VL-3302"]);
  });
  it("mantém busca por código exato", () => {
    expect(filtrarPecas(pecas, "codigo", "FO-4521")).toEqual([pecas[0]]);
    expect(filtrarPecas(pecas, "codigo", "FO")).toEqual([]);
  });
  it("encontra código original exato sem acento e sem diferenciar maiúsculas", () => {
    const itens = [{ ...pecas[0]!, codigo_original: "ÓEM-123" }];
    expect(filtrarPecas(itens, "codigo", " oem-123 ")).toEqual(itens);
    expect(filtrarPecas(itens, "codigo", "OEM")).toEqual([]);
    expect(filtrarPecas(itens, "codigo", "fo-4521")).toEqual(itens);
  });
  it("mostra o total real de peças cadastradas", () => {
    expect(resumoCatalogo(pecas).total).toBe(3);
    expect(resumoCatalogo([]).total).toBe(0);
  });
});
describe("filtro por fabricante", () => {
  const lista = [
    { fabricante: "Bosch" }, { fabricante: "bosch " }, { fabricante: "TRW" }, { fabricante: "" }, { fabricante: null },
  ];
  it("lista fabricantes sem repetir e conta as peças", () => {
    expect(listarFabricantes(lista)).toEqual([{ nome: "Bosch", total: 2 }, { nome: "TRW", total: 1 }]);
  });
  it("filtra pelo fabricante exato ou devolve tudo", () => {
    expect(filtrarPorFabricante(lista, "BOSCH")).toHaveLength(2);
    expect(filtrarPorFabricante(lista, "Bos")).toHaveLength(0);
    expect(filtrarPorFabricante(lista, "")).toHaveLength(5);
  });
});
