import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Peca = Database["public"]["Tables"]["pecas"]["Row"];
export type PecaInput = Omit<Peca, "id" | "created_at">;

export async function buscarPorCodigo(codigo: string): Promise<Peca[]> {
  const { data, error } = await supabase.from("pecas").select("*").eq("codigo", codigo.trim());
  if (error) throw error;
  return data;
}
export async function listarPecas(): Promise<Peca[]> {
  const { data, error } = await supabase.from("pecas").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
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
