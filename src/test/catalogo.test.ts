import { describe, expect, it } from "vitest";
import { filtrarPecas, resumoCatalogo, listarFabricantes, filtrarPorFabricante, filtrarPorModelo, normalizarCodigo } from "@/lib/catalogo";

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
  it("acha o código exato", () => {
    expect(filtrarPecas(pecas, "codigo", "FO-4521")).toEqual([pecas[0]]);
  });
  it("com menos de 3 caracteres, só aceita o código inteiro", () => {
    expect(filtrarPecas(pecas, "codigo", "FO")).toEqual([]);
  });
  it("acha código original sem acento e sem diferenciar maiúsculas, inteiro ou em parte", () => {
    const itens = [{ ...pecas[0]!, codigo_original: "ÓEM-123" }];
    expect(filtrarPecas(itens, "codigo", " oem-123 ")).toEqual(itens);
    expect(filtrarPecas(itens, "codigo", "OEM")).toEqual(itens);
    expect(filtrarPecas(itens, "codigo", "fo-4521")).toEqual(itens);
  });
  it("ignora espaços, hífens, pontos e barras no código", () => {
    const itens = [{ codigo: "MQB-FRE-0002", codigo_original: "2QB698151C", nome: "Pastilha", fabricante: null }];
    for (const termo of ["2QB 698 151 C", "2qb.698.151-c", "2QB698151C", "2QB/698/151/C", "mqb fre 0002", "MQB.FRE.0002"]) {
      expect(filtrarPecas(itens, "codigo", termo)).toEqual(itens);
    }
    expect(normalizarCodigo(" 2Q0-698.451 b ")).toBe("2q0698451b");
  });
  it("aceita parte do código e mostra primeiro o igual, depois o que começa com o termo", () => {
    const itens = [
      { codigo: "XX-1", codigo_original: "A2QB698", nome: "contém", fabricante: null },
      { codigo: "XX-2", codigo_original: "2QB698151C", nome: "começa", fabricante: null },
      { codigo: "XX-3", codigo_original: "2QB698", nome: "igual", fabricante: null },
      { codigo: "XX-4", codigo_original: "5QM816411B", nome: "outro", fabricante: null },
    ];
    expect(filtrarPecas(itens, "codigo", "2QB 698").map((p) => p.nome)).toEqual(["igual", "começa", "contém"]);
  });
  it("termo só com separadores não traz nada", () => {
    expect(filtrarPecas(pecas, "codigo", " - . ")).toEqual([]);
  });
  it("busca por nome com várias palavras, em qualquer ordem", () => {
    const itens = [
      { codigo: "A", nome: "Pastilha de freio dianteira — Gol G5", fabricante: null },
      { codigo: "B", nome: "Filtro de óleo — Gol G6", fabricante: null },
    ];
    expect(filtrarPecas(itens, "nome", "pastilha gol").map((p) => p.codigo)).toEqual(["A"]);
    expect(filtrarPecas(itens, "nome", "gol PASTILHA").map((p) => p.codigo)).toEqual(["A"]);
    expect(filtrarPecas(itens, "nome", "freio oleo")).toEqual([]);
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

describe("filtro por modelo", () => {
  const nomes = [
    "Pastilha de freio — Gol G5", "Pastilha de freio — Golf", "Correia — Fox", "Correia — CrossFox",
    "Correia — SpaceFox", "Coifa — Tera", "Pisca lateral (repetidor) esquerdo — Passat", "Lanterna — T-Cross",
    "Vela — Up!", "Bomba — Polo Track", "Bomba — Polo Sedan", "Bomba — Polo",
  ];
  const itens = nomes.map((nome) => ({ nome }));
  const de = (modelo: string) => filtrarPorModelo(itens, modelo).map((p) => p.nome);
  it("Gol não traz Golf", () => {
    expect(de("Gol")).toEqual(["Pastilha de freio — Gol G5"]);
    expect(de("Golf")).toEqual(["Pastilha de freio — Golf"]);
  });
  it("Fox não traz CrossFox nem SpaceFox", () => {
    expect(de("Fox")).toEqual(["Correia — Fox"]);
    expect(de("CrossFox")).toEqual(["Correia — CrossFox"]);
  });
  it("Tera não traz peças com 'lateral' no nome", () => {
    expect(de("Tera")).toEqual(["Coifa — Tera"]);
  });
  it("funciona com hífen e ponto de exclamação", () => {
    expect(de("T-Cross")).toEqual(["Lanterna — T-Cross"]);
    expect(de("Up!")).toEqual(["Vela — Up!"]);
  });
  it("Polo traz Polo, Polo Sedan e Polo Track; Polo Track só o Track", () => {
    expect(de("Polo")).toHaveLength(3);
    expect(de("Polo Track")).toEqual(["Bomba — Polo Track"]);
  });
  it("sem modelo devolve tudo", () => {
    expect(filtrarPorModelo(itens, "")).toHaveLength(itens.length);
    expect(filtrarPorModelo(itens)).toHaveLength(itens.length);
  });
});
