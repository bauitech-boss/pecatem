import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Cog, ExternalLink, Factory, Tag } from "lucide-react";
import { linksDeCompra } from "@/lib/lojas";
import { buscarPecaPorCodigoExato, listarRelacionadas } from "@/lib/pecas";
import { descricaoDaPeca, jsonLdPeca, urlDaPeca } from "@/lib/seo";

export const Route = createFileRoute("/peca/$codigo")({
  loader: async ({ params }) => {
    const peca = await buscarPecaPorCodigoExato(params.codigo);
    if (!peca) throw notFound();
    return { peca, relacionadas: await listarRelacionadas(peca) };
  },
  head: ({ loaderData }) => {
    const peca = loaderData?.peca;
    if (!peca) return { meta: [{ title: "Peça não encontrada — PeçaTem" }, { name: "robots", content: "noindex" }] };
    const titulo = `${peca.nome} (${peca.codigo}) — PeçaTem`;
    const descricao = descricaoDaPeca(peca);
    return {
      meta: [
        { title: titulo },
        { name: "description", content: descricao },
        { property: "og:title", content: titulo },
        { property: "og:description", content: descricao },
        { property: "og:type", content: "product" },
        { property: "og:url", content: urlDaPeca(peca.codigo) },
        ...(peca.imagem_url ? [{ property: "og:image", content: peca.imagem_url }] : []),
        { property: "og:site_name", content: "PeçaTem" },
        { property: "og:locale", content: "pt_BR" },
        { name: "twitter:card", content: peca.imagem_url ? "summary_large_image" : "summary" },
        { name: "twitter:title", content: titulo },
        { name: "twitter:description", content: descricao },
        ...(peca.imagem_url ? [{ name: "twitter:image", content: peca.imagem_url }] : []),
      ],
      links: [{ rel: "canonical", href: urlDaPeca(peca.codigo) }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(jsonLdPeca(peca)) }],
    };
  },
  notFoundComponent: () => (
    <main id="conteudo" className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Peça não encontrada</h1>
      <p className="mt-2 text-muted-foreground">Esse código não existe no catálogo.</p>
      <Link to="/" className="mt-6 inline-flex items-center gap-2 text-accent underline"><ArrowLeft className="h-4 w-4" />Voltar ao catálogo</Link>
    </main>
  ),
  component: PaginaPeca,
});

function PaginaPeca() {
  const { peca, relacionadas } = Route.useLoaderData();
  const preco = peca.preco !== null ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(peca.preco) : "Consulte o preço";
  return <main id="conteudo" className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
    <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Voltar ao catálogo</Link>
    <article className="mt-6 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="flex min-h-56 items-center justify-center rounded-md border bg-card p-6">
        {peca.imagem_url ? <img src={peca.imagem_url} alt={peca.nome} width={480} height={320} fetchPriority="high" decoding="async" className="max-h-72 w-full object-contain" /> : <span className="flex h-20 w-20 items-center justify-center rounded-md bg-secondary"><Cog className="h-12 w-12 text-accent" /></span>}
      </div>
      <div className="min-w-0">
        <p className="break-all font-mono text-xs font-semibold text-muted-foreground">{peca.codigo}</p>
        <h1 className="mt-2 break-words text-3xl font-bold">{peca.nome}</h1>
        {peca.codigo_original ? <p className="mt-2 break-all text-sm text-muted-foreground">Código original: {peca.codigo_original}</p> : <p className="mt-2 text-sm text-muted-foreground">Código original: <span className="rounded bg-muted px-1.5 py-0.5 font-medium">a confirmar</span>. Ainda não confirmamos o código desta peça; confira com seu mecânico ou pelo chassi antes de comprar.</p>}
        <p className="mt-4 text-2xl font-bold text-accent">{preco}</p>
        {peca.preco !== null && <p className="mt-1 text-xs text-muted-foreground">Preço de referência com base em anúncios do mercado em dezembro de 2026. Pode variar conforme marca, modelo e vendedor.</p>}
        <section className="mt-5 rounded-md border bg-secondary p-4" aria-labelledby="onde-encontrar">
          <h2 id="onde-encontrar" className="text-sm font-bold">Onde encontrar</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {linksDeCompra(peca).map((l) => <a key={l.loja} href={l.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="inline-flex items-center gap-1.5 rounded-[4px] border bg-card px-3 py-2 text-xs font-semibold hover:border-accent hover:text-accent">{l.direto ? "Ver anúncio" : "Pesquisar"} · {l.loja}<ExternalLink className="h-3 w-3" /></a>)}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">O PeçaTem é só catálogo e não vende peças. Os links levam a lojas de terceiros; confira compatibilidade e vendedor antes de comprar.</p>
        </section>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><Factory className="h-4 w-4" aria-hidden="true" />{peca.fabricante || "Fabricante não informado"}</span>
          <span className="flex items-center gap-1.5"><Tag className="h-4 w-4" aria-hidden="true" />{peca.categoria || "Sem categoria"}</span>
        </div>
        {peca.descricao && <p className="mt-6 whitespace-pre-line break-words leading-relaxed">{peca.descricao}</p>}
      </div>
    </article>
    {relacionadas.length > 0 && <section className="mt-12" aria-labelledby="relacionadas">
      <h2 id="relacionadas" className="text-lg font-bold">Mais em {peca.categoria}</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {relacionadas.map((r) => <li key={r.id}><Link to="/peca/$codigo" params={{ codigo: r.codigo }} className="block rounded-md border bg-card p-4 transition-colors hover:border-accent"><span className="block break-all font-mono text-xs text-muted-foreground">{r.codigo}</span><span className="mt-1 block break-words font-semibold">{r.nome}</span></Link></li>)}
      </ul>
    </section>}
  </main>;
}
