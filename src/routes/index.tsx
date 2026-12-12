import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, PackageSearch, ArrowDown, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CatalogDashboard } from "@/components/CatalogDashboard";
import { listarPecas } from "@/lib/pecas";
import { filtrarPecas, filtrarPorFabricante, filtrarPorModelo, listarFabricantes, type CampoBusca } from "@/lib/catalogo";
import { Octagrama } from "@/components/Marca";
import { SITE_URL } from "@/lib/seo";
import { paginar } from "@/lib/paginacao";
import { urlMercadoLivre } from "@/lib/lojas";
import { PaginacaoPecas } from "@/components/PaginacaoPecas";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): { pagina?: number; campo?: string; q?: string; fab?: string; modelo?: string } => ({
    ...(typeof search["pagina"] === "number" ? { pagina: search["pagina"] } : {}),
    ...(typeof search["campo"] === "string" ? { campo: search["campo"] } : {}),
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["fab"] === "string" && search["fab"] ? { fab: search["fab"] } : {}),
    ...(typeof search["modelo"] === "string" && search["modelo"] ? { modelo: search["modelo"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "PeçaTem — Catálogo independente de peças automotivas" },
      { name: "description", content: "Pesquise peças automotivas por código, nome ou fabricante. Códigos originais, fotos e preços de referência para Polo, Virtus, Nivus, T-Cross, Gol e mais." },
      { property: "og:title", content: "PeçaTem — Catálogo independente de peças automotivas" },
      { property: "og:description", content: "Pesquise peças por código, nome ou fabricante antes de comprar onde preferir." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:site_name", content: "PeçaTem" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:image", content: `${SITE_URL}/og-image.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "PeçaTem, catálogo independente de peças automotivas" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "PeçaTem — Catálogo independente de peças automotivas" },
      { name: "twitter:description", content: "Pesquise peças por código, nome ou fabricante antes de comprar onde preferir." },
      { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
    scripts: [{ type: "application/ld+json", children: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "PeçaTem",
      url: `${SITE_URL}/`,
      inLanguage: "pt-BR",
      potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/?campo=nome&q={termo}`, "query-input": "required name=termo" },
    }) }],
  }),
  component: Index,
});

const campos: { valor: CampoBusca; label: string; exemplo: string }[] = [
  { valor: "codigo", label: "Código", exemplo: "Digite o código da peça (ex.: 2QB698151C ou MQB-FRE-0002)" },
  { valor: "nome", label: "Nome da peça", exemplo: "Digite o nome da peça (ex.: filtro de óleo)" },
  { valor: "fabricante", label: "Fabricante", exemplo: "Digite o fabricante (ex.: Bosch)" },
];

/** O botão filtra pelo modelo como palavra inteira no nome da peça (ver filtrarPorModelo). */
const MODELOS = ["Polo", "Polo Track", "Virtus", "Nivus", "T-Cross", "Tera", "Taos", "Tiguan", "Gol", "Voyage", "Saveiro", "Fox", "CrossFox", "SpaceFox", "Up!", "Fusca", "Jetta", "Golf", "Passat"];

function Index() {
  const catalogo = useQuery({ queryKey: ["pecas"], queryFn: listarPecas, staleTime: 5 * 60 * 1000 });
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const campo: CampoBusca = search.campo === "nome" || search.campo === "fabricante" ? search.campo : "codigo";
  const [termo, setTermo] = useState(search.q ?? "");
  const busca = search.q ? { campo, termo: search.q } : null;
  const topoLista = useRef<HTMLDivElement>(null);
  const pecas = catalogo.data ?? [];
  const fabricantes = listarFabricantes(pecas);
  const porBusca = busca ? filtrarPecas(pecas, busca.campo, busca.termo) : pecas;
  const resultados = filtrarPorModelo(filtrarPorFabricante(porBusca, search.fab), search.modelo);
  const paginacao = paginar(resultados, search.pagina ?? 1);
  const onSubmit = (e: FormEvent) => { e.preventDefault(); void navigate({ search: { campo, q: termo.trim(), pagina: 1, ...(search.fab ? { fab: search.fab } : {}), ...(search.modelo ? { modelo: search.modelo } : {}) }, resetScroll: false }); };
  const limpar = () => { setTermo(""); void navigate({ search: { campo, pagina: 1 }, resetScroll: false }); };
  const escolherFabricante = (fab: string) => void navigate({ search: (prev) => { const { fab: _anterior, ...resto } = prev; return { ...resto, pagina: 1, ...(fab ? { fab } : {}) }; }, resetScroll: false });
  const trocarPagina = async (pagina: number) => {
    await navigate({ search: (prev) => ({ ...prev, pagina }), resetScroll: false });
    topoLista.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  const preco = (v: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(v);
  const campoAtual = campos.find((c) => c.valor === campo);
  const temFiltro = Boolean(busca || search.fab || search.modelo);
  const tituloResultados = busca && search.modelo
    ? `Resultados para “${busca.termo}” no ${search.modelo}`
    : busca ? `Resultados para “${busca.termo}”`
    : search.modelo ? `Peças do ${search.modelo}` : "Todas as peças";

  return <main id="conteudo">
    <section className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8">
      <div className="hero rounded-lg bg-primary text-primary-foreground">
        <img src="/marca.svg" alt="" aria-hidden="true" width={420} height={420} fetchPriority="high" className="hero-mark" />
        <div className="max-w-xl px-6 py-12 sm:px-10 sm:py-16">
          <h1 className="text-4xl font-bold leading-[1.1] sm:text-5xl">Encontre a peça certa pelo código<span className="text-brand">.</span></h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-primary-foreground/80">Catálogo independente com código original, fabricante e preço de referência. Pesquise aqui e compre onde preferir.</p>
          <a href="#catalogo" className="mt-7 inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-semibold text-accent-foreground hover:bg-accent/90">Pesquisar peças <ArrowDown className="h-4 w-4" aria-hidden="true" /></a>
        </div>
      </div>
      <div className="py-6"><CatalogDashboard pecas={pecas} carregando={catalogo.isLoading} erro={catalogo.isError} /></div>
    </section>

    <section id="modelos" aria-labelledby="titulo-modelos" className="mx-auto max-w-6xl scroll-mt-24 px-4 pb-10 sm:px-6">
      <h2 id="titulo-modelos" className="text-2xl font-semibold">Pesquisar por modelo</h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {MODELOS.map((m) => {
          const ativo = search.modelo === m;
          return <li key={m}><Link to="/" search={(prev) => { const { modelo: _anterior, ...resto } = prev; return { ...resto, pagina: 1, ...(ativo ? {} : { modelo: m }) }; }} hash="catalogo" aria-current={ativo ? "true" : undefined} className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium ${ativo ? "border-accent bg-accent text-accent-foreground" : "bg-card hover:border-accent hover:text-accent"}`}>{m}</Link></li>;
        })}
      </ul>
    </section>

    <section id="catalogo" aria-labelledby="titulo-catalogo" className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-12 sm:px-6">
      <h2 id="titulo-catalogo" className="text-3xl font-bold">Catálogo</h2>
      <form onSubmit={onSubmit} role="search" className="mt-5 rounded-lg border bg-card p-4 sm:p-5">
        <div role="group" aria-label="Buscar por" className="mb-4 flex gap-1 overflow-x-auto rounded-md bg-secondary p-1 sm:w-fit">
          {campos.map((item) => <button key={item.valor} type="button" aria-pressed={campo === item.valor} onClick={() => { setTermo(""); void navigate({ search: { campo: item.valor, pagina: 1 }, resetScroll: false }); }} className={`h-10 shrink-0 rounded px-4 text-sm font-medium transition-colors ${campo === item.valor ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>{item.label}</button>)}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" /><Input aria-label={campoAtual?.label ?? "Busca"} placeholder={campoAtual?.exemplo} value={termo} onChange={(e) => setTermo(e.target.value)} autoComplete="off" className="h-12 pl-12 text-base" /></div>
          <Button type="submit" disabled={catalogo.isLoading || catalogo.isError} className="h-12 bg-accent px-8 text-base font-semibold text-accent-foreground hover:bg-accent/90">Buscar</Button>
        </div>
        {fabricantes.length > 0 && <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="filtro-fabricante" className="text-sm font-medium text-muted-foreground">Fabricante</label>
          <select id="filtro-fabricante" value={search.fab ?? ""} onChange={(e) => escolherFabricante(e.target.value)} className="h-11 w-full rounded-md border bg-background px-3 text-sm sm:w-64">
            <option value="">Todos os fabricantes</option>
            {fabricantes.map((f) => <option key={f.nome} value={f.nome}>{f.nome} ({f.total})</option>)}
          </select>
          {search.fab && <Button type="button" variant="ghost" size="sm" onClick={() => escolherFabricante("")}><RotateCcw className="h-3 w-3" aria-hidden="true" />Limpar fabricante</Button>}
        </div>}
      </form>
      {catalogo.isLoading && <div role="status" aria-live="polite" className="py-10"><span className="sr-only">Carregando catálogo…</span><div aria-hidden="true" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-64 animate-pulse rounded-lg border bg-secondary" />)}</div></div>}
      {catalogo.isError && <div role="alert" className="py-8 text-center"><p className="text-destructive">Não foi possível carregar as peças.</p><Button variant="outline" className="mt-4" onClick={() => void catalogo.refetch()}><RotateCcw className="h-4 w-4" aria-hidden="true" />Tentar novamente</Button></div>}
      {!catalogo.isLoading && !catalogo.isError && <>
        <div ref={topoLista} className="flex scroll-mt-20 flex-wrap items-center justify-between gap-3 py-5"><p role="status" aria-live="polite" className="text-sm"><span className="font-semibold">{tituloResultados}</span><span className="ml-2 text-muted-foreground">{resultados.length ? `${paginacao.inicio}–${paginacao.fim} de ${paginacao.total}` : "0 peças"}</span></p>{temFiltro && <Button variant="ghost" size="sm" onClick={() => { setTermo(""); void navigate({ search: { campo, pagina: 1 }, resetScroll: false }); }}><RotateCcw className="h-3 w-3" aria-hidden="true" />Limpar busca e filtros</Button>}</div>
        {resultados.length === 0 ? <div className="rounded-lg border border-dashed py-14 text-center"><PackageSearch className="mx-auto mb-4 h-10 w-10 text-muted-foreground" aria-hidden="true" /><p className="font-semibold">{temFiltro ? "Nenhuma peça encontrada" : "O catálogo ainda está vazio"}</p><p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">{temFiltro ? "Confira a grafia, tente só parte do nome ou busque pelo modelo do carro." : "Volte em breve: novas peças são adicionadas toda semana."}</p>{temFiltro && <Button variant="outline" size="sm" className="mt-5" onClick={() => { setTermo(""); void navigate({ search: { campo: "codigo", pagina: 1 }, resetScroll: false }); }}>Ver todas as peças</Button>}</div> : <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {paginacao.itens.map((p) => <li key={p.id} className="group relative flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card transition-colors focus-within:ring-2 focus-within:ring-ring hover:border-foreground/30">
            <div className="flex aspect-[4/3] items-center justify-center bg-muted/50">
              {p.imagem_url ? <img src={p.imagem_url} alt="" loading="lazy" decoding="async" width={320} height={240} className="h-full w-full object-contain p-4" /> : <Octagrama className="h-16 w-16 text-muted-foreground/40" traco={22} />}
            </div>
            <div className="flex flex-1 flex-col p-4">
              <p className="break-all font-mono text-xs text-muted-foreground">{p.codigo}</p>
              <h3 className="mt-1 break-words text-lg font-semibold leading-snug"><Link to="/peca/$codigo" params={{ codigo: p.codigo }} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">{p.nome}</Link></h3>
              <p className="mt-1 text-xs text-muted-foreground">{[p.fabricante, p.categoria].filter(Boolean).join(" · ") || "Fabricante não informado"}</p>
              <p className="mt-1 break-all text-xs text-muted-foreground">Cód. original: {p.codigo_original ? p.codigo_original : <span className="rounded bg-muted px-1.5 py-0.5 font-medium" title="Ainda não confirmamos o código original desta peça. Confira com o seu mecânico ou pelo chassi antes de comprar.">a confirmar</span>}</p>
              <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                {p.preco !== null ? <p className="text-lg font-bold">{preco(p.preco)}<span className="block text-[11px] font-normal text-muted-foreground">preço de referência</span></p> : <p className="text-sm text-muted-foreground">Sem preço de referência</p>}
                <a href={p.fonte_url && /mercadolivre\.com\.br/.test(p.fonte_url) ? p.fonte_url : urlMercadoLivre(p)} target="_blank" rel="noopener noreferrer nofollow sponsored" className="relative z-10 shrink-0 text-xs font-semibold text-accent underline-offset-4 hover:underline">Onde encontrar<span aria-hidden="true"> ↗</span><span className="sr-only"> {p.nome} (abre em nova aba)</span></a>
              </div>
            </div>
          </li>)}
        </ul>}
        {resultados.length > 0 && <PaginacaoPecas pagina={paginacao.pagina} paginas={paginacao.paginas} onChange={(p) => void trocarPagina(p)} />}
      </>}
    </section>
  </main>;
}
