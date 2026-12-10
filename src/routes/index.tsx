import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Search, PackageSearch, Factory, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buscarPorCodigo } from "@/lib/pecas";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PeçaTem — Busque peças automotivas por código" },
      { name: "description", content: "Encontre peças automotivas pelo código exato no portal PeçaTem." },
      { property: "og:title", content: "PeçaTem — Busca de peças" },
      { property: "og:description", content: "Encontre peças automotivas pelo código exato." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [codigo, setCodigo] = useState("");
  const busca = useMutation({ mutationFn: buscarPorCodigo });
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (codigo.trim()) busca.mutate(codigo);
  };
  return (
    <main className="min-h-screen bg-background">
      <section className="px-4 py-16" style={{ background: "var(--gradient-hero)" }}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-accent">Portal de peças automotivas</p>
          <h1 className="mt-3 text-4xl font-extrabold text-primary-foreground sm:text-5xl">Encontre a peça certa pelo código</h1>
          <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-2 rounded-lg bg-card p-2 shadow-xl sm:flex-row">
            <Input aria-label="Código da peça" placeholder="Digite o código da peça (ex.: FO-4521)" value={codigo}
              onChange={(e) => setCodigo(e.target.value)} className="h-12 border-0 text-base shadow-none focus-visible:ring-0" />
            <Button type="submit" disabled={busca.isPending} className="h-12 bg-accent px-8 text-base font-semibold text-accent-foreground hover:bg-accent/90">
              <Search className="mr-1 h-5 w-5" /> Buscar
            </Button>
          </form>
        </div>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-10">
        {busca.isError && <p className="text-destructive">Não foi possível buscar agora. Tente novamente.</p>}
        {busca.data && busca.data.length === 0 && (
          <div className="rounded-lg border border-dashed bg-card p-10 text-center text-muted-foreground">
            <PackageSearch className="mx-auto mb-3 h-10 w-10" />
            Nenhuma peça encontrada para o código <strong className="text-foreground">{busca.variables}</strong>.
          </div>
        )}
        {busca.data && busca.data.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{busca.data.length} resultado(s)</h2>
            {busca.data.map((p) => (
              <article key={p.id} className="rounded-lg border border-l-4 border-l-accent bg-card p-6 shadow-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold text-primary">{p.nome}</h3>
                  <span className="rounded bg-primary px-2 py-1 font-mono text-sm text-primary-foreground">{p.codigo}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><Factory className="h-4 w-4" /> {p.fabricante || "—"}</span>
                  <span className="flex items-center gap-1"><Tag className="h-4 w-4" /> {p.categoria || "—"}</span>
                </div>
                {p.descricao && <p className="mt-3 text-foreground">{p.descricao}</p>}
              </article>
            ))}
          </div>
        )}
        {!busca.data && !busca.isError && (
          <p className="text-center text-muted-foreground">A busca é feita pelo código exato da peça.</p>
        )}
      </section>
    </main>
  );
}
