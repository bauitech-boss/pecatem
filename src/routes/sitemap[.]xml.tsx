import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { montarSitemap } from "@/lib/seo";

async function codigosDasPecas() {
  const todas: { codigo: string; created_at: string }[] = [];
  for (let de = 0; ; de += 1000) {
    const { data, error } = await supabase.from("pecas").select("codigo, created_at").order("codigo").range(de, de + 999);
    if (error) throw error;
    todas.push(...(data ?? []));
    if (!data || data.length < 1000) return todas;
  }
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => new Response(montarSitemap(await codigosDasPecas()), {
        headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      }),
    },
  },
});
