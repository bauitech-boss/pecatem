import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listarPecas } from "@/lib/pecas";
import { contarPendencias, pendencias, temPendencia, type Pendencia } from "@/lib/qualidade";
import { paginar } from "@/lib/paginacao";
import { PaginacaoPecas } from "@/components/PaginacaoPecas";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const chaves = pendencias.map((p) => p.chave) as string[];

export const Route = createFileRoute("/admin/qualidade")({
  validateSearch: (s: Record<string, unknown>): { filtro?: Pendencia; pagina?: number } => ({
    ...(typeof s["filtro"] === "string" && chaves.includes(s["filtro"]) ? { filtro: s["filtro"] as Pendencia } : {}),
    ...(typeof s["pagina"] === "number" ? { pagina: s["pagina"] } : {}),
  }),
  component: Qualidade,
});

function Qualidade() {
  const pecas = useQuery({ queryKey: ["pecas"], queryFn: listarPecas });
  const { filtro = "sem_preco", pagina } = Route.useSearch();
  const navigate = Route.useNavigate();
  const lista = pecas.data ?? [];
  const contagem = contarPendencias(lista);
  const afetadas = lista.filter((p) => temPendencia(p, filtro));
  const pag = paginar(afetadas, pagina ?? 1);

  return <div>
    <h1 className="text-2xl font-bold text-primary">Qualidade do catálogo</h1>
    <p className="text-muted-foreground">Veja o que falta preencher nas peças. Para corrigir, use a aba Peças ou a importação.</p>
    <div role="group" aria-label="Tipo de pendência" className="mt-5 flex flex-wrap gap-2">
      {pendencias.map((p) => <button key={p.chave} type="button" aria-pressed={filtro === p.chave}
        onClick={() => void navigate({ search: { filtro: p.chave }, resetScroll: false })}
        className={`rounded-md border px-4 py-2 text-sm ${filtro === p.chave ? "border-accent bg-accent text-accent-foreground" : "bg-card text-muted-foreground hover:border-accent"}`}>
        {p.label} <span className="ml-1 font-bold tabular-nums">{pecas.isLoading ? "…" : contagem[p.chave].toLocaleString("pt-BR")}</span>
      </button>)}
    </div>
    <p className="mt-3 text-sm text-muted-foreground">{pendencias.find((p) => p.chave === filtro)?.dica}</p>
    <div className="mt-4 overflow-x-auto rounded-lg border bg-card">
      <Table>
        <TableHeader className="bg-muted"><TableRow><TableHead>Código</TableHead><TableHead>Nome</TableHead><TableHead>Categoria</TableHead><TableHead>Fabricante</TableHead></TableRow></TableHeader>
        <TableBody>
          {pecas.isLoading && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Carregando…</TableCell></TableRow>}
          {!pecas.isLoading && afetadas.length === 0 && <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Nenhuma peça com essa pendência. 🎉</TableCell></TableRow>}
          {pag.itens.map((p) => <TableRow key={p.id}>
            <TableCell className="font-mono font-semibold"><Link to="/peca/$codigo" params={{ codigo: p.codigo }} className="hover:text-accent">{p.codigo}</Link></TableCell>
            <TableCell>{p.nome}</TableCell><TableCell>{p.categoria}</TableCell><TableCell>{p.fabricante || "—"}</TableCell>
          </TableRow>)}
        </TableBody>
      </Table>
      {pag.total > 0 && <p className="px-4 pt-3 text-sm text-muted-foreground">Mostrando {pag.inicio}–{pag.fim} de {pag.total} peças</p>}
      {pag.paginas > 1 && <PaginacaoPecas pagina={pag.pagina} paginas={pag.paginas} onChange={(n) => void navigate({ search: { filtro, pagina: n }, resetScroll: false })} />}
    </div>
  </div>;
}
