import { describe, expect, it } from "vitest";
import { contarPendencias, temPendencia } from "@/lib/qualidade";
import { LIMITE_LEGENDA, montarLegenda, validarPublicacao } from "@/lib/instagram";

const peca = { preco: null, imagem_url: "", fabricante: "", codigo_original: "", fonte_url: "" };
const completa = { preco: 10, imagem_url: "https://x/y.jpg", fabricante: "TRW", codigo_original: "123", fonte_url: "https://x" };

describe("qualidade do catálogo", () => {
  it("detecta cada pendência", () => {
    for (const chave of ["sem_preco", "sem_foto", "sem_fabricante", "sem_codigo_original", "sem_fonte"] as const) {
      expect(temPendencia(peca, chave)).toBe(true);
      expect(temPendencia(completa, chave)).toBe(false);
    }
  });
  it("preço zero não conta como sem preço e espaços contam como vazio", () => {
    expect(temPendencia({ ...completa, preco: 0 }, "sem_preco")).toBe(false);
    expect(temPendencia({ ...completa, fabricante: "  " }, "sem_fabricante")).toBe(true);
  });
  it("conta pendências", () => {
    expect(contarPendencias([peca, completa, peca])).toEqual({ sem_preco: 2, sem_foto: 2, sem_fabricante: 2, sem_codigo_original: 2, sem_fonte: 2 });
  });
});

describe("instagram", () => {
  const base = { codigo: "MQB-FRE-0001", nome: "Pastilha de freio", fabricante: "TRW", categoria: "Freios", codigo_original: "5Q0698151", preco: null };
  it("monta a legenda só com dados existentes", () => {
    const l = montarLegenda(base);
    expect(l).toContain("MQB-FRE-0001");
    expect(l).toContain("pecatem.app/peca/MQB-FRE-0001");
    expect(l).toContain("#freios");
    expect(l).not.toContain("Preço");
    expect(montarLegenda({ ...base, preco: 99.9 })).toContain("R$");
    expect(montarLegenda({ ...base, fabricante: "", codigo_original: "" })).not.toContain("Fabricante");
  });
  it("respeita o limite de caracteres", () => {
    expect(montarLegenda({ ...base, nome: "x".repeat(5000) }).length).toBeLessThanOrEqual(LIMITE_LEGENDA);
  });
  it("valida imagem https e legenda", () => {
    expect(validarPublicacao("http://x/a.jpg", "oi")).not.toBeNull();
    expect(validarPublicacao("https://x/a.jpg", " ")).not.toBeNull();
    expect(validarPublicacao("https://x/a.jpg", "oi")).toBeNull();
    expect(validarPublicacao("https://x/a.jpg", "x".repeat(LIMITE_LEGENDA + 1))).not.toBeNull();
  });
});
