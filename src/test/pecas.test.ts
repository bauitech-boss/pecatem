import { beforeEach, describe, expect, it, vi } from "vitest";

const { range } = vi.hoisted(() => ({ range: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => ({ select: () => ({ order: function order() { return { order, range }; } }) }) } }));
import { listarPecas } from "@/lib/pecas";

describe("carregamento do catálogo completo", () => {
  beforeEach(() => range.mockReset());
  it("carrega além de 1000 e mantém mais recentes primeiro", async () => {
    const primeira = Array.from({ length: 1000 }, (_, i) => ({ id: String(i) }));
    range.mockResolvedValueOnce({ data: primeira, error: null }).mockResolvedValueOnce({ data: [{ id: "1000" }], error: null });
    const resultado = await listarPecas();
    expect(range.mock.calls).toEqual([[0, 999], [1000, 1999]]);
    expect(resultado).toHaveLength(1001);
    expect(resultado[0]?.id).toBe("1000");
  });
  it("não retorna um catálogo parcial quando uma página falha", async () => {
    range.mockResolvedValueOnce({ data: Array.from({ length: 1000 }, () => ({})), error: null }).mockResolvedValueOnce({ data: null, error: new Error("Falha") });
    await expect(listarPecas()).rejects.toThrow("Falha");
  });
});