import { createFileRoute, Link } from "@tanstack/react-router";
import { PackageSearch, Search, BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/sobre")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Sobre o PeçaTem — catálogo independente de peças automotivas" },
    { name: "description", content: "O PeçaTem é um catálogo independente para encontrar peças automotivas por código, nome ou fabricante. Não vendemos peças." },
    { property: "og:title", content: "Sobre o PeçaTem" },
    { property: "og:url", content: "https://pecatem.app/sobre" },
  ], links: [{ rel: "canonical", href: "https://pecatem.app/sobre" }] }),
  component: Sobre,
});

const cards = [
  { icon: Search, t: "Busca por código", d: "Pesquise pelo código da peça, pelo nome ou pelo fabricante e chegue rápido ao item certo." },
  { icon: BadgeCheck, t: "Dados com fonte", d: "Códigos originais e fotos só entram quando há fonte. Quando falta, mostramos “a confirmar”." },
  { icon: PackageSearch, t: "Só catálogo", d: "Não vendemos peças. Os preços são apenas referência de mercado, sem oferta." },
];

function Sobre() {
  return <main id="conteudo" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
    <section className="rounded-md border bg-secondary p-6 sm:p-10">
      <h1 className="max-w-2xl text-4xl font-semibold">Um catálogo dedicado a encontrar a peça certa<span className="text-accent">.</span></h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">O PeçaTem reúne peças automotivas com código, fabricante e categoria para você pesquisar com segurança antes de comprar onde preferir.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {cards.map(({ icon: Icon, t, d }) => <div key={t} className="rounded-md border bg-card p-5"><Icon className="h-5 w-5 text-accent" aria-hidden="true" /><h2 className="mt-3 text-lg font-semibold">{t}</h2><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>)}
      </div>
    </section>
    <p className="mt-6 text-sm text-muted-foreground">Serviço privado e independente, sem vínculo com montadoras ou fabricantes citados. <Link to="/" hash="catalogo" className="text-accent underline">Ir ao catálogo</Link></p>
  </main>;
}
