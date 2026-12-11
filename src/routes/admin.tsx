import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminGate } from "@/components/AdminGate";
import { CatalogDashboard } from "@/components/CatalogDashboard";
import { ImportarPecas } from "@/components/ImportarPecas";
import { excluirPeca, listarPecas, salvarPeca, type Peca, type PecaInput } from "@/lib/pecas";
import { paginar } from "@/lib/paginacao";
import { PaginacaoPecas } from "@/components/PaginacaoPecas";

export const Route = createFileRoute("/admin")({
  staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>): { pagina?: number } => typeof search["pagina"] === "number" ? { pagina: search["pagina"] } : {},
  head: () => ({
    meta: [
      { title: "Administração — PeçaTem" },
      { name: "description", content: "Cadastre, edite e exclua peças do portal PeçaTem." },
      { property: "og:title", content: "Administração — PeçaTem" },
      { property: "og:description", content: "Gestão de peças cadastradas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  return <AdminGate><Admin /></AdminGate>;
}

const vazio: PecaInput = { codigo: "", nome: "", fabricante: "", categoria: "", descricao: "", codigo_original: "", preco: null, imagem_url: "", fonte_url: "" };

function Admin() {
  const qc = useQueryClient();
  const pecas = useQuery({ queryKey: ["pecas"], queryFn: listarPecas });
  const [form, setForm] = useState<PecaInput>(vazio);
  const [editId, setEditId] = useState<string | null>(null);
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const topoLista = useRef<HTMLElement>(null);
  const paginacao = paginar(pecas.data ?? [], search.pagina ?? 1);
  const trocarPagina = async (pagina: number) => {
    await navigate({ search: { pagina }, resetScroll: false });
    topoLista.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  const salvar = useMutation({
    mutationFn: () => salvarPeca({ ...form, codigo: form.codigo.trim() }, editId ?? undefined),
    onSuccess: () => {
      toast.success(editId ? "Peça atualizada." : "Peça cadastrada.");
      setForm(vazio); setEditId(null);
      void qc.invalidateQueries({ queryKey: ["pecas"] });
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erro ao salvar."),
  });
  const excluir = useMutation({
    mutationFn: excluirPeca,
    onSuccess: () => { toast.success("Peça excluída."); void qc.invalidateQueries({ queryKey: ["pecas"] }); },
    onError: () => toast.error("Erro ao excluir."),
  });

  const editar = (p: Peca) => {
    setEditId(p.id);
    setForm({ codigo: p.codigo, nome: p.nome, fabricante: p.fabricante, categoria: p.categoria, descricao: p.descricao, codigo_original: p.codigo_original, preco: p.preco, imagem_url: p.imagem_url, fonte_url: p.fonte_url });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const onSubmit = (e: FormEvent) => { e.preventDefault(); salvar.mutate(); };
  const set = (k: Exclude<keyof PecaInput, "preco">) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  return (
    <main className="mx-auto min-h-screen max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-primary">Administração de peças</h1>
      <p className="text-muted-foreground">Cadastre novas peças e gerencie o catálogo.</p>
      <div className="mt-6"><CatalogDashboard pecas={pecas.data ?? []} carregando={pecas.isLoading} erro={pecas.isError} /></div>

      <form onSubmit={onSubmit} className="mt-6 rounded-lg border bg-card p-6 shadow-sm">
        <h2 className="mb-4 font-semibold text-primary">{editId ? "Editar peça" : "Cadastrar nova peça"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><Label htmlFor="codigo">Código</Label><Input id="codigo" required value={form.codigo} onChange={set("codigo")} /></div>
          <div><Label htmlFor="nome">Nome da peça</Label><Input id="nome" required value={form.nome} onChange={set("nome")} /></div>
          <div><Label htmlFor="fabricante">Fabricante</Label><Input id="fabricante" value={form.fabricante} onChange={set("fabricante")} /></div>
          <div><Label htmlFor="categoria">Categoria</Label><Input id="categoria" value={form.categoria} onChange={set("categoria")} /></div>
          <div><Label htmlFor="codigo-original">Código original</Label><Input id="codigo-original" value={form.codigo_original} onChange={set("codigo_original")} /></div>
          <div><Label htmlFor="preco">Preço (R$)</Label><Input id="preco" type="number" min="0" max="99999999.99" step="0.01" value={form.preco ?? ""} onChange={(e) => setForm({ ...form, preco: e.target.value === "" ? null : Number(e.target.value) })} /></div>
          <div><Label htmlFor="imagem-url">URL da imagem</Label><Input id="imagem-url" type="url" pattern="https://.*" value={form.imagem_url} onChange={set("imagem_url")} /></div>
          <div><Label htmlFor="fonte-url">URL da fonte</Label><Input id="fonte-url" type="url" pattern="https://.*" value={form.fonte_url} onChange={set("fonte_url")} /></div>
          <div className="sm:col-span-2"><Label htmlFor="descricao">Descrição</Label><Textarea id="descricao" value={form.descricao} onChange={set("descricao")} /></div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button type="submit" disabled={salvar.isPending} className="bg-accent text-accent-foreground hover:bg-accent/90">
            <Plus className="mr-1 h-4 w-4" />{editId ? "Salvar alterações" : "Cadastrar peça"}
          </Button>
          {editId && <Button type="button" variant="outline" onClick={() => { setEditId(null); setForm(vazio); }}><X className="mr-1 h-4 w-4" />Cancelar</Button>}
        </div>
      </form>

      <ImportarPecas />

      <section ref={topoLista} className="mt-8 scroll-mt-6 rounded-lg border bg-card shadow-sm">
        <h2 className="border-b px-6 py-4 font-semibold text-primary">Peças cadastradas ({pecas.data?.length ?? 0})</h2>
        {!pecas.isLoading && !pecas.isError && <p className="px-6 py-3 text-sm text-muted-foreground">Mostrando {paginacao.inicio}–{paginacao.fim} de {paginacao.total} peças</p>}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-muted">
              <TableRow><TableHead>Código</TableHead><TableHead>Nome</TableHead><TableHead>Fabricante</TableHead><TableHead>Categoria</TableHead><TableHead>Descrição</TableHead><TableHead className="text-right">Ações</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {pecas.isLoading && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Carregando…</TableCell></TableRow>}
              {pecas.isError && <TableRow><TableCell colSpan={6} className="text-center text-destructive">Não foi possível carregar o catálogo. Tente novamente.</TableCell></TableRow>}
              {pecas.data?.length === 0 && <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Nenhuma peça cadastrada.</TableCell></TableRow>}
              {paginacao.itens.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-mono font-semibold">{p.codigo}</TableCell>
                  <TableCell>{p.nome}</TableCell>
                  <TableCell>{p.fabricante}</TableCell>
                  <TableCell>{p.categoria}</TableCell>
                  <TableCell className="max-w-xs truncate">{p.descricao}</TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button size="sm" variant="ghost" aria-label={`Editar ${p.codigo}`} onClick={() => editar(p)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="sm" variant="ghost" aria-label={`Excluir ${p.codigo}`} className="text-destructive"
                      onClick={() => { if (confirm(`Excluir a peça ${p.codigo}?`)) excluir.mutate(p.id); }}><Trash2 className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {!pecas.isLoading && !pecas.isError && paginacao.total > 0 && <PaginacaoPecas pagina={paginacao.pagina} paginas={paginacao.paginas} onChange={(p) => void trocarPagina(p)} />}
      </section>
    </main>
  );
}
