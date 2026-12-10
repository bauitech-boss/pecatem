import { describe, expect, it } from "vitest";
import { filtrarPecas, resumoCatalogo } from "@/lib/catalogo";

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
  it("mostra o total real de peças cadastradas", () => {
    expect(resumoCatalogo(pecas).total).toBe(3);
    expect(resumoCatalogo([]).total).toBe(0);
  });
});