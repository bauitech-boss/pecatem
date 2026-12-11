import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/admin/sistema")({ component: Sistema });

const links = [
  { rotulo: "Sitemap do site", href: `${SITE_URL}/sitemap.xml`, detalhe: "Lista de todas as páginas de peças enviada ao Google." },
  { rotulo: "robots.txt", href: `${SITE_URL}/robots.txt`, detalhe: "Regras para os buscadores." },
  { rotulo: "Google Search Console", href: "https://search.google.com/search-console", detalhe: "Acompanhe quantas páginas o Google já indexou." },
  { rotulo: "Bing Webmaster Tools", href: "https://www.bing.com/webmasters", detalhe: "Mesmo acompanhamento para o Bing." },
];

function Sistema() {
  return <div>
    <h1 className="text-2xl font-bold text-primary">Sistema</h1>
    <p className="text-muted-foreground">Endereços úteis para acompanhar o site nos buscadores.</p>
    <ul className="mt-5 grid gap-3 sm:grid-cols-2">
      {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer" className="block rounded-lg border bg-card p-4 transition-colors hover:border-accent">
        <span className="flex items-center justify-between font-semibold">{l.rotulo}<ExternalLink className="h-4 w-4 text-muted-foreground" /></span>
        <span className="mt-1 block text-sm text-muted-foreground">{l.detalhe}</span>
      </a></li>)}
    </ul>
  </div>;
}
