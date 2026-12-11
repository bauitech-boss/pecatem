import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, PackageSearch, Factory, Tag, ArrowDown, ArrowUpRight, RotateCcw, Cog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CatalogDashboard } from "@/components/CatalogDashboard";
import { listarPecas } from "@/lib/pecas";
import { filtrarPecas, filtrarPorFabricante, listarFabricantes, type CampoBusca } from "@/lib/catalogo";
import pzinhoAsset from "@/assets/pzinho.svg.asset.json";
import { paginar } from "@/lib/paginacao";
import { urlMercadoLivre } from "@/lib/lojas";
import { PaginacaoPecas } from "@/components/PaginacaoPecas";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): { pagina?: number; campo?: string; q?: string; fab?: string } => ({
    ...(typeof search["pagina"] === "number" ? { pagina: search["pagina"] } : {}),
    ...(typeof search["campo"] === "string" ? { campo: search["campo"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["fab"] === "string" && search["fab"] ? { fab: search["fab"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "PeçaTem — Catálogo de peças automotivas" },
      { name: "description", content: "Encontre peças por código, nome ou fabricante no PeçaTem e acompanhe o catálogo automotivo." },
      { property: "og:title", content: "PeçaTem — Catálogo de peças automotivas" },
      { property: "og:description", content: "Sua próxima peça está aqui. Busque por código, nome ou fabricante." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const campos: { valor: CampoBusca; label: string; exemplo: string }[] = [
  { valor: "codigo", label: "Código", exemplo: "Digite o código da peça (ex.: FO-4521)" },
  { valor: "nome", label: "Nome da peça", exemplo: "Digite o nome da peça (ex.: filtro de óleo)" },
  { valor: "fabricante", label: "Fabricante", exemplo: "Digite o fabricante (ex.: Bosch)" },
];

const MODELOS = ["Polo", "Virtus", "Nivus", "T-Cross", "Tera", "Taos", "Tiguan", "Gol", "Voyage", "Saveiro", "Fox", "Up!", "Jetta", "Golf", "Passat"];

function Index() {
  const catalogo = useQuery({ queryKey: ["pecas"], queryFn: listarPecas });
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const campo: CampoBusca = search.campo === "nome" || search.campo === "fabricante" ? search.campo : "codigo";
  const [termo, setTermo] = useState(search.q ?? "");
  const busca = search.q ? { campo, termo: search.q } : null;
  const topoLista = useRef<HTMLDivElement>(null);
  const pecas = catalogo.data ?? [];
  const fabricantes = listarFabricantes(pecas);
  const porBusca = busca ? filtrarPecas(pecas, busca.campo, busca.termo) : pecas;
  const resultados = filtrarPorFabricante(porBusca, search.fab);
  const paginacao = paginar(resultados, search.pagina ?? 1);
  const onSubmit = (e: FormEvent) => { e.preventDefault(); void navigate({ search: { campo, q: termo.trim(), pagina: 1, ...(search.fab ? { fab: search.fab } : {}) }, resetScroll: false }); };
  const limpar = () => { setTermo(""); void navigate({ search: { campo, pagina: 1 }, resetScroll: false }); };
  const escolherFabricante = (fab: string) => void navigate({ search: (prev) => { const { fab: _anterior, ...resto } = prev; return { ...resto, pagina: 1, ...(fab ? { fab } : {}) }; }, resetScroll: false });
  const trocarPagina = async (pagina: number) => {
    await navigate({ search: (prev) => ({ ...prev, pagina }), resetScroll: false });
    topoLista.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  return <main>
    <section className="mx-auto max-w-6xl px-4 pt-7 sm:px-6 sm:pt-9">
      <div className="automotive-cover min-h-[340px] rounded-md bg-primary sm:min-h-[370px]">
       <img src={pzinhoAsset.url} alt="PZinho, marca do PeçaTem" className="cover-mark" fetchPriority="high" />
        <div className="cover-content flex min-h-[340px] max-w-xl flex-col justify-center px-6 py-9 text-primary-foreground sm:min-h-[370px] sm:px-10">
          <div className="mb-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest"><span className="h-1 w-7 bg-accent" /> O universo automotivo, conectado</div>
          <h1 className="text-5xl font-extrabold sm:text-6xl">Peça<span className="text-accent">Tem</span><span className="text-accent">.</span></h1>
          <p className="mt-4 text-2xl font-semibold sm:text-3xl">A peça certa.<br />O próximo caminho.</p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-primary-foreground/80">Encontre o que seu carro precisa no nosso catálogo de peças automotivas.</p>
          <a href="#catalogo" className="mt-6 flex w-fit items-center gap-2 text-sm font-semibold text-primary-foreground">Explorar catálogo <ArrowDown className="h-4 w-4 text-accent" /></a>
        </div>
      </div>
      <div className="py-7"><CatalogDashboard pecas={pecas} carregando={catalogo.isLoading} erro={catalogo.isError} /></div>
    </section>

    <section id="modelos" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-10 sm:px-6">
      <p className="text-xs font-bold uppercase tracking-widest text-accent">Por modelo</p>
      <h2 className="mt-2 text-2xl font-semibold">Peças para os modelos que você procura</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {MODELOS.map((m) => <Link key={m} to="/" search={{ campo: "nome", q: m, pagina: 1 }} hash="catalogo" className="rounded-full border bg-card px-4 py-1.5 text-sm font-medium hover:border-accent hover:text-accent">{m}</Link>)}
      </div>
    </section>

    <section id="catalogo" className="mx-auto max-w-6xl scroll-mt-6 px-4 pb-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-bold uppercase tracking-widest text-accent">Encontre sua peça</p><h2 className="mt-2 text-3xl font-bold">Catálogo automotivo</h2></div>
        <span className="flex items-center gap-2 text-sm text-muted-foreground"><Cog className="h-4 w-4" /> Peças que movem você</span>
      </div>
      <form onSubmit={onSubmit} className="mt-6 border-y py-5">
        <div role="group" aria-label="Buscar por" className="mb-4 flex gap-2">
          {campos.map((item) => <Button key={item.valor} type="button" variant={campo === item.valor ? "default" : "ghost"} aria-pressed={campo === item.valor} onClick={() => { setTermo(""); void navigate({ search: { campo: item.valor, pagina: 1 }, resetScroll: false }); }} className={campo === item.valor ? "bg-accent text-accent-foreground hover:bg-accent/90" : "text-muted-foreground"}>{item.label}</Button>)}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-muted-foreground" /><Input aria-label={campos.find((c) => c.valor === campo)?.label ?? "Busca"} placeholder={campos.find((c) => c.valor === campo)?.exemplo} value={termo} onChange={(e) => setTermo(e.target.value)} className="h-13 bg-card pl-12 text-base" /></div>
          <Button type="submit" disabled={catalogo.isLoading || catalogo.isError} className="h-13 bg-accent px-8 text-base font-semibold text-accent-foreground hover:bg-accent/90"><Search className="h-4 w-4" />Buscar peças</Button>
        </div>
        {fabricantes.length > 0 && <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="filtro-fabricante" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"><Factory className="h-4 w-4" />Fabricante</label>
          <select id="filtro-fabricante" value={search.fab ?? ""} onChange={(e) => escolherFabricante(e.target.value)} className="h-11 w-full rounded-md border bg-card px-3 text-sm sm:w-64">
            <option value="">Todos os fabricantes</option>
            {fabricantes.map((f) => <option key={f.nome} value={f.nome}>{f.nome} ({f.total})</option>)}
          </select>
          {search.fab && <Button type="button" variant="ghost" size="sm" onClick={() => escolherFabricante("")}><RotateCcw className="h-3 w-3" />Limpar fabricante</Button>}
        </div>}
      </form>
      {catalogo.isLoading && <p role="status" className="py-10 text-center text-muted-foreground">Carregando catálogo…</p>}
      {catalogo.isError && <div role="alert" className="py-8 text-center"><p className="text-destructive">Não foi possível carregar as peças.</p><Button variant="outline" className="mt-4" onClick={() => void catalogo.refetch()}><RotateCcw className="h-4 w-4" />Tentar novamente</Button></div>}
      {!catalogo.isLoading && !catalogo.isError && <>
        <div ref={topoLista} className="scroll-mt-6 flex flex-wrap items-center justify-between gap-3 py-6"><div><h3 className="text-sm font-semibold">{busca ? `Resultados para “${busca.termo}”` : "Todas as peças"} <span className="ml-2 font-normal text-muted-foreground">({resultados.length})</span></h3><p className="mt-2 text-sm text-muted-foreground">Mostrando {paginacao.inicio}–{paginacao.fim} de {paginacao.total} peças</p></div>{busca && <Button variant="ghost" size="sm" onClick={limpar}><RotateCcw className="h-3 w-3" />Limpar busca</Button>}</div>
        {resultados.length === 0 ? <div className="py-12 text-center"><PackageSearch className="mx-auto mb-4 h-10 w-10 text-muted-foreground" /><p className="font-semibold">{busca || search.fab ? "Nenhuma peça encontrada" : "O catálogo ainda está vazio"}</p>{(busca || search.fab) && <p className="mt-2 text-sm text-muted-foreground">Tente outro nome, fabricante ou código.</p>}</div> : <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginacao.itens.map((p) => <article key={p.id} className="flex min-w-0 flex-col rounded-md border bg-card p-5 transition-colors hover:border-accent">
            {p.imagem_url && <img src={p.imagem_url} alt={p.nome} loading="lazy" width={320} height={160} className="mb-5 h-40 w-full object-contain" />}
            <div className="mb-5 flex items-center justify-between gap-2">{!p.imagem_url && <span className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary"><Cog className="h-6 w-6 text-accent" /></span>}<span className="break-all font-mono text-xs font-semibold text-muted-foreground">{p.codigo}</span></div>
            <h4 className="break-words text-xl font-bold"><Link to="/peca/$codigo" params={{ codigo: p.codigo }} className="hover:text-accent">{p.nome}</Link></h4>
            {p.codigo_original ? <p className="mt-2 break-all text-xs text-muted-foreground">Cód. original: {p.codigo_original}</p> : <p className="mt-2 text-xs text-muted-foreground" title="Ainda não confirmamos o código original desta peça. Confira com o seu mecânico ou pelo chassi antes de comprar.">Cód. original: <span className="rounded bg-muted px-1.5 py-0.5 font-medium">a confirmar</span></p>}
            <p className="mt-3 text-xl font-bold text-accent">{p.preco !== null ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(p.preco) : "Consulte o preço"}{p.preco !== null && <span className="ml-2 text-xs font-normal text-muted-foreground">preço de referência</span>}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground"><span className="flex items-center gap-1.5"><Factory className="h-3.5 w-3.5 shrink-0" />{p.fabricante || "Não informado"}</span><span className="flex items-center gap-1.5"><Tag className="h-3.5 w-3.5 shrink-0" />{p.categoria || "Sem categoria"}</span></div>
            {p.descricao && <p className="mt-4 break-words border-t pt-4 text-sm leading-relaxed text-muted-foreground">{p.descricao}</p>}
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold"><Link to="/peca/$codigo" params={{ codigo: p.codigo }} className="text-accent hover:underline">Ver detalhes</Link><a href={p.fonte_url && /mercadolivre\.com\.br/.test(p.fonte_url) ? p.fonte_url : urlMercadoLivre(p)} target="_blank" rel="noopener noreferrer nofollow sponsored" className="hover:text-accent">Onde encontrar ↗</a></div>
          </article>)}
        </div>}
        {resultados.length > 0 && <PaginacaoPecas pagina={paginacao.pagina} paginas={paginacao.paginas} onChange={(p) => void trocarPagina(p)} />}
      </>}
    </section>
  </main>;
}
