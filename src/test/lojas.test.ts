import { describe, expect, it } from "vitest";
import { linksDeCompra, urlMercadoLivre } from "@/lib/lojas";

describe("linksDeCompra", () => {
  it("monta busca no Mercado Livre e no Google quando não há link direto", () => {
    const l = linksDeCompra({ nome: "Pastilha de freio dianteira — Polo", codigo_original: "2QB698151C", fonte_url: "" });
    expect(l.map((x) => x.loja)).toEqual(["Mercado Livre", "Google Shopping"]);
    expect(l[0]?.direto).toBe(false);
    expect(l[0]?.url).toBe("https://lista.mercadolivre.com.br/2qb698151c-pastilha-de-freio-dianteira-polo");
  });
  it("usa o anúncio direto quando a fonte é do Mercado Livre", () => {
    const l = linksDeCompra({ nome: "Buzina — Polo", fonte_url: "https://www.mercadolivre.com.br/buzina/up/MLBU1" });
    expect(l[0]).toEqual({ loja: "Mercado Livre", url: "https://www.mercadolivre.com.br/buzina/up/MLBU1", direto: true });
  });
  it("inclui o site oficial da VW quando a fonte é dele", () => {
    const l = linksDeCompra({ nome: "Volante — Taos", fonte_url: "https://pecas.vw.com.br/produto/volante-vw-1/2" });
    expect(l.map((x) => x.loja)).toEqual(["Peças VW (site oficial)", "Mercado Livre", "Google Shopping"]);
  });
  it("ignora fonte inválida", () => {
    expect(urlMercadoLivre({ nome: "Capô — Gol G7" })).toBe("https://lista.mercadolivre.com.br/capo-gol-g7");
    expect(linksDeCompra({ nome: "Capô — Gol G7", fonte_url: "lixo" }).length).toBe(2);
  });
});
