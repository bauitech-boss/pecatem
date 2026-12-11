import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Copy, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { listarPecas } from "@/lib/pecas";
import { filtrarPecas } from "@/lib/catalogo";
import { LIMITE_LEGENDA, SEGREDOS_INSTAGRAM, montarLegenda, validarPublicacao } from "@/lib/instagram";
import { publicarNoInstagram, statusInstagram } from "@/lib/instagram.functions";

export const Route = createFileRoute("/admin/instagram")({ component: Instagram });

function Instagram() {
  const status = useQuery({ queryKey: ["instagram-status"], queryFn: () => statusInstagram(), retry: false });
  const pecas = useQuery({ queryKey: ["pecas"], queryFn: listarPecas });
  const [busca, setBusca] = useState("");
  const [codigo, setCodigo] = useState("");
  const [imagem, setImagem] = useState("");
  const [legenda, setLegenda] = useState("");
  const [publicado, setPublicado] = useState<string | null>(null);

  const achadas = useMemo(() => (busca.trim() ? filtrarPecas(pecas.data ?? [], "nome", busca).slice(0, 8) : []), [busca, pecas.data]);
  const escolher = (c: string) => {
    const peca = pecas.data?.find((p) => p.codigo === c);
    if (!peca) return;
    setCodigo(c); setBusca(""); setPublicado(null);
    setLegenda(montarLegenda(peca)); setImagem(peca.imagem_url || "");
  };
  const erro = validarPublicacao(imagem, legenda);
  const publicar = useMutation({
    mutationFn: () => publicarNoInstagram({ data: { imagemUrl: imagem, legenda } }),
    onSuccess: (r) => { setPublicado(r.id); toast.success("Publicado no Instagram."); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Não foi possível publicar."),
  });
  const copiar = async () => {
    try { await navigator.clipboard.writeText(legenda); toast.success("Legenda copiada."); } catch { toast.error("Não foi possível copiar."); }
  };

  return <div>
    <h1 className="text-2xl font-bold text-primary">Instagram</h1>
    <p className="text-muted-foreground">Publique peças no perfil pela API oficial do Instagram.</p>

    <section aria-label="Conexão" className="mt-5 rounded-lg border bg-card p-6">
      <h2 className="font-semibold">Conexão com a API</h2>
      {status.isLoading && <p className="mt-2 text-sm text-muted-foreground">Verificando…</p>}
      {status.isError && <p role="alert" className="mt-2 text-sm text-destructive">Não foi possível verificar a conexão.</p>}
      {status.data?.configurado && <p className="mt-2 flex items-center gap-2 text-sm"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-600" />Conectado. Os segredos estão cadastrados.</p>}
      {status.data && !status.data.configurado && <div className="mt-2 text-sm">
        <p className="flex items-center gap-2"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />Ainda não configurado. Cadastre estes segredos no Lovable Cloud (Segredos):</p>
        <ul className="mt-2 list-disc space-y-1 pl-8 font-mono text-xs">{SEGREDOS_INSTAGRAM.map((s) => <li key={s}>{s}{status.data.faltando.includes(s) ? " — falta" : " — ok"}</li>)}</ul>
        <p className="mt-3 text-muted-foreground">O token vem do aplicativo na Meta for Developers, com a permissão <span className="font-mono">instagram_content_publish</span>, e a conta precisa ser profissional (Business ou Criador). O ID é o da conta do Instagram ligada ao aplicativo.</p>
      </div>}
    </section>

    <section aria-label="Nova publicação" className="mt-5 rounded-lg border bg-card p-6">
      <h2 className="font-semibold">Nova publicação</h2>
      <div className="mt-4 grid gap-4">
        <div>
          <Label htmlFor="ig-busca">Escolha uma peça pelo nome</Label>
          <Input id="ig-busca" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Ex.: pastilha, filtro de óleo…" />
          {achadas.length > 0 && <ul className="mt-2 divide-y rounded-md border">{achadas.map((p) => <li key={p.id}><button type="button" onClick={() => escolher(p.codigo)} className="block w-full px-3 py-2 text-left text-sm hover:bg-muted"><span className="font-mono text-xs text-muted-foreground">{p.codigo}</span> {p.nome}</button></li>)}</ul>}
          {codigo && <p className="mt-2 text-sm text-muted-foreground">Peça escolhida: <span className="font-mono">{codigo}</span></p>}
        </div>
        <div>
          <Label htmlFor="ig-imagem">Endereço da imagem (https, JPG ou PNG público)</Label>
          <Input id="ig-imagem" type="url" value={imagem} onChange={(e) => setImagem(e.target.value)} placeholder="https://…" />
          {imagem.trim() && /^https:\/\//i.test(imagem.trim()) && <img src={imagem.trim()} alt="Prévia da imagem" className="mt-3 max-h-64 rounded-md border object-contain" />}
        </div>
        <div>
          <Label htmlFor="ig-legenda">Legenda</Label>
          <Textarea id="ig-legenda" rows={9} value={legenda} onChange={(e) => setLegenda(e.target.value)} />
          <p className="mt-1 text-xs text-muted-foreground">{legenda.length}/{LIMITE_LEGENDA} caracteres</p>
        </div>
        {erro && (legenda || imagem) && <p className="text-sm text-muted-foreground">{erro}</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => void copiar()} disabled={!legenda}><Copy className="mr-1 h-4 w-4" />Copiar legenda</Button>
          <Button type="button" disabled={!!erro || !status.data?.configurado || publicar.isPending} onClick={() => { if (confirm("Publicar agora no Instagram?")) publicar.mutate(); }} className="bg-accent text-accent-foreground hover:bg-accent/90"><Send className="mr-1 h-4 w-4" />{publicar.isPending ? "Publicando…" : "Publicar agora"}</Button>
        </div>
        {publicado && <p role="status" className="text-sm">Publicado. Código da publicação: <span className="font-mono">{publicado}</span></p>}
      </div>
    </section>

    <section aria-label="Agendamento" className="mt-5 rounded-lg border border-dashed bg-card p-6">
      <h2 className="font-semibold">Fila e agendamento</h2>
      <p className="mt-2 text-sm text-muted-foreground">Em breve. Para agendar e publicar sozinho precisa de uma tabela no banco, que a Lovable cria com uma mensagem. Quando você configurar a API, deixo a fila pronta.</p>
    </section>
  </div>;
}
