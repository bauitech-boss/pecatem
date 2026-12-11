import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { listarPecas } from "@/lib/pecas";
import { resumoCatalogo } from "@/lib/catalogo";
import { contarPendencias, pendencias } from "@/lib/qualidade";
import { statusInstagram } from "@/lib/instagram.functions";

export const Route = createFileRoute("/admin/")({ component: Inicio });

function Inicio() {
  const pecas = useQuery({ queryKey: ["pecas"], queryFn: listarPecas });
  const instagram = useQuery({ queryKey: ["instagram-status"], queryFn: () => statusInstagram(), retry: false });
  const lista = pecas.data ?? [];
  const resumo = resumoCatalogo(lista);
  const falta = contarPendencias(lista);
  const aguardando = pendencias.filter((p) => falta[p.chave] > 0);
  const carregando = pecas.isLoading;
  const num = (n: number) => (carregando ? "…" : pecas.isError ? "—" : n.toLocaleString("pt-BR"));

  const cartoes = [
    { rotulo: "Peças no ar", valor: num(resumo.total), detalhe: "Catálogo público agora" },
    { rotulo: "Fabricantes", valor: num(resumo.fabricantes), detalhe: "Aparecem no filtro" },
    { rotulo: "Categorias", valor: num(resumo.categorias), detalhe: "Do freio à carroceria" },
    { rotulo: "Sem preço", valor: num(falta.sem_preco), detalhe: "Mostram \"Consulte o preço\"" },
  ];
  const menus = [
    { to: "/admin/pecas", titulo: "Peças", linha: `${num(resumo.total)} peças, cadastro e importação`, ok: true },
    { to: "/admin/qualidade", titulo: "Qualidade do catálogo", linha: aguardando.length ? `${aguardando.length} tipos de pendência` : "Catálogo completo", ok: aguardando.length === 0 },
    { to: "/admin/instagram", titulo: "Instagram", linha: instagram.data?.configurado ? "Conectado pela API" : "Falta configurar a API", ok: !!instagram.data?.configurado },
    { to: "/admin/sistema", titulo: "Sistema", linha: "Sitemap, Google e segredos", ok: true },
  ] as const;

  return <div>
    <h1 className="text-2xl font-bold text-primary">Início</h1>
    <p className="text-muted-foreground">O que precisa de você hoje e como o portal está indo.</p>

    <section aria-label="Precisa de você" className="mt-5 rounded-lg border bg-card p-6">
      <h2 className="font-semibold">Precisa de você</h2>
      {aguardando.length === 0 && instagram.data?.configurado
        ? <p className="mt-3 text-muted-foreground">Nada esperando por você. Tudo em dia.</p>
        : <ul className="mt-3 space-y-2 text-sm">
          {!instagram.isLoading && !instagram.data?.configurado && <li><Link to="/admin/instagram" className="text-accent underline">Configurar o Instagram</Link> <span className="text-muted-foreground">— faltam os segredos da API</span></li>}
          {aguardando.map((p) => <li key={p.chave}><Link to="/admin/qualidade" search={{ filtro: p.chave }} className="text-accent underline">{falta[p.chave].toLocaleString("pt-BR")} peças {p.label.toLowerCase()}</Link> <span className="text-muted-foreground">— {p.dica}</span></li>)}
        </ul>}
    </section>

    <section aria-label="Números" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cartoes.map((c) => <div key={c.rotulo} className="rounded-lg border bg-card p-4">
        <p className="text-sm text-muted-foreground">{c.rotulo}</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">{c.valor}</p>
        <p className="mt-1 text-xs text-muted-foreground">{c.detalhe}</p>
      </div>)}
    </section>

    <h2 className="mt-8 font-semibold">Menus</h2>
    <section aria-label="Menus" className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {menus.map((m) => <Link key={m.to} to={m.to} className="rounded-lg border bg-card p-4 transition-colors hover:border-accent">
        <p className="font-semibold">{m.titulo}</p>
        <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground"><span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${m.ok ? "bg-emerald-600" : "bg-accent"}`} />{m.linha}</p>
      </Link>)}
    </section>
  </div>;
}
