import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { SEGREDOS_INSTAGRAM, validarPublicacao } from "@/lib/instagram";

const GRAPH = "https://graph.facebook.com/v21.0";

async function exigirAdmin(supabase: { rpc: (fn: "has_role", args: { _role: "admin"; _user_id: string }) => PromiseLike<{ data: boolean | null }> }, userId: string) {
  const { data } = await supabase.rpc("has_role", { _role: "admin", _user_id: userId });
  if (!data) throw new Error("Apenas administradores podem usar o Instagram.");
}

/** Diz quais segredos faltam, sem revelar nenhum valor. */
export const statusInstagram = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await exigirAdmin(context.supabase, context.userId);
    const faltando = SEGREDOS_INSTAGRAM.filter((nome) => !process.env[nome]);
    return { configurado: faltando.length === 0, faltando: [...faltando] };
  });

/** Publica uma imagem com legenda no Instagram (API oficial: cria o contêiner e publica). */
export const publicarNoInstagram = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((dados: { imagemUrl: string; legenda: string }) => dados)
  .handler(async ({ context, data }) => {
    await exigirAdmin(context.supabase, context.userId);
    const erro = validarPublicacao(data.imagemUrl, data.legenda);
    if (erro) throw new Error(erro);
    const token = process.env["INSTAGRAM_ACCESS_TOKEN"];
    const conta = process.env["INSTAGRAM_ACCOUNT_ID"];
    if (!token || !conta) throw new Error("Instagram ainda não configurado. Cadastre os segredos INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_ACCOUNT_ID.");

    const criar = await fetch(`${GRAPH}/${encodeURIComponent(conta)}/media`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Bearer ${token}` },
      body: new URLSearchParams({ image_url: data.imagemUrl.trim(), caption: data.legenda }),
    });
    const contenedor = (await criar.json()) as { id?: string; error?: { message?: string } };
    if (!criar.ok || !contenedor.id) throw new Error(`Instagram recusou a imagem: ${contenedor.error?.message ?? criar.status}`);

    const publicar = await fetch(`${GRAPH}/${encodeURIComponent(conta)}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Bearer ${token}` },
      body: new URLSearchParams({ creation_id: contenedor.id }),
    });
    const resultado = (await publicar.json()) as { id?: string; error?: { message?: string } };
    if (!publicar.ok || !resultado.id) throw new Error(`Não foi possível publicar: ${resultado.error?.message ?? publicar.status}`);
    return { id: resultado.id };
  });
