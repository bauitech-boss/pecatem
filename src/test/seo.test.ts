import { describe, expect, it } from "vitest";
import { descricaoDaPeca, jsonLdPeca, montarSitemap, urlDaPeca } from "@/lib/seo";

const peca = { id: "1", created_at: "2026-12-01T10:00:00Z", codigo: "MQB-FRE-0001", codigo_original: "5Q0698151", nome: "Pastilha de freio", fabricante: "TRW", categoria: "Freios", descricao: "", imagem_url: "", fonte_url: "", preco: null };

describe("seo", () => {
  it("monta a URL da peça com o código codificado", () => {
    expect(urlDaPeca("A B/1")).toBe("https://pecatem.app/peca/A%20B%2F1");
  });
  it("gera sitemap com a home e as peças, escapando caracteres", () => {
    const xml = montarSitemap([{ codigo: "A&B", created_at: "2026-12-01T10:00:00Z" }]);
    expect(xml).toContain("<loc>https://pecatem.app/</loc>");
    expect(xml).toContain("A%26B");
    expect(xml).toContain("<lastmod>2026-12-01</lastmod>");
  });
  it("descrição curta, sem passar de 155 caracteres", () => {
    expect(descricaoDaPeca({ ...peca, descricao: "x".repeat(400) }).length).toBeLessThanOrEqual(155);
    expect(descricaoDaPeca(peca)).toContain("MQB-FRE-0001");
  });
  it("JSON-LD nunca inclui oferta (preço é só de referência)", () => {
    expect(jsonLdPeca(peca)).not.toHaveProperty("offers");
    expect(jsonLdPeca({ ...peca, preco: 99.9 })).not.toHaveProperty("offers");
    expect(jsonLdPeca({ ...peca, fabricante: "" })).not.toHaveProperty("brand");
  });
});
