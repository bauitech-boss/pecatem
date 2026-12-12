import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { filtrarPecas } from "@/lib/catalogo";

export type Peca = Database["public"]["Tables"]["pecas"]["Row"];
export type PecaInput = Omit<Peca, "id" | "created_at">;

export async function buscarPorCodigo(codigo: string): Promise<Peca[]> {
  return filtrarPecas(await listarTodasPecas(), "codigo", codigo);
}
export async function listarPecas(): Promise<Peca[]> {
  return (await listarTodasPecas()).reverse();
}
export async function salvarPeca(input: PecaInput, id?: string) {
  const { error } = id
    ? await supabase.from("pecas").update(input).eq("id", id)
    : await supabase.from("pecas").insert(input);
  if (error) throw new Error(error.code === "23505" ? "Já existe uma peça com esse código." : error.message);
}
export async function excluirPeca(id: string) {
  const { error } = await supabase.from("pecas").delete().eq("id", id);
  if (error) throw error;
}

// ---- Importação em lote ----
export type ModoImportacao = "ignorar" | "atualizar";

/** Busca o catálogo inteiro, em páginas de 1.000 (limite padrão da API). */
export async function listarTodasPecas(): Promise<Peca[]> {
  const tamanho = 1000;
  const pagina = (inicio: number) => supabase.from("pecas").select("*")
    .order("created_at", { ascending: true }).order("id", { ascending: true })
    .range(inicio, inicio + tamanho - 1);
  const primeira = await pagina(0);
  if (primeira.error) throw primeira.error;
  if (primeira.data.length < tamanho) return primeira.data;
  // Demais páginas em paralelo, em vez de uma após a outra.
  const { count, error: erroContagem } = await supabase.from("pecas").select("id", { count: "exact", head: true });
  if (erroContagem || count === null) throw erroContagem ?? new Error("Não foi possível contar as peças.");
  const inicios: number[] = [];
  for (let inicio = tamanho; inicio < count; inicio += tamanho) inicios.push(inicio);
  const restantes = await Promise.all(inicios.map(pagina));
  const todas = [...primeira.data];
  for (const r of restantes) { if (r.error) throw r.error; todas.push(...r.data); }
  return todas;
}

/**
 * Envia as peças em blocos de 200. Peças com código já existente são ignoradas ou atualizadas,
 * conforme o modo. Repetir a importação é seguro: não duplica nada.
 */
export async function importarPecas(
  pecas: PecaImportadaEnvio[],
  modo: ModoImportacao,
  aoProgredir?: (enviadas: number, total: number) => void,
) {
  const bloco = 200;
  for (let i = 0; i < pecas.length; i += bloco) {
    const parte = pecas.slice(i, i + bloco).map((p) => ({
      fabricante: "", categoria: "", descricao: "", codigo_original: "", preco: null, imagem_url: "", fonte_url: "", ...p,
    }));
    const { error } = await supabase.from("pecas").upsert(parte, { onConflict: "codigo", ignoreDuplicates: modo === "ignorar" });
    if (error) {
      throw new Error(`Falhou ao enviar as peças ${i + 1} a ${i + parte.length}: ${error.message}. As anteriores já foram salvas; é seguro importar o arquivo de novo.`);
    }
    aoProgredir?.(Math.min(i + bloco, pecas.length), pecas.length);
  }
}
export type PecaImportadaEnvio = Pick<PecaInput, "codigo" | "nome"> & Partial<Omit<PecaInput, "codigo" | "nome">>;

/** Uma peça pelo código exato (usado na página da peça). */
export async function buscarPecaPorCodigoExato(codigo: string): Promise<Peca | null> {
  const { data, error } = await supabase.from("pecas").select("*").eq("codigo", codigo).maybeSingle();
  if (error) throw error;
  return data;
}

/** Outras peças da mesma categoria, para links internos. */
export async function listarRelacionadas(peca: Peca, limite = 6): Promise<Peca[]> {
  if (!peca.categoria) return [];
  const { data, error } = await supabase.from("pecas").select("*").eq("categoria", peca.categoria).neq("id", peca.id).order("codigo").limit(limite);
  if (error) throw error;
  return data ?? [];
}
