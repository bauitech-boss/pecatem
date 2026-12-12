import { resumoCatalogo } from "@/lib/catalogo";
import type { Peca } from "@/lib/pecas";

export function CatalogDashboard({ pecas, carregando, erro }: { pecas: Peca[]; carregando: boolean; erro: boolean }) {
  const resumo = resumoCatalogo(pecas);
  const nf = new Intl.NumberFormat("pt-BR");
  return <dl aria-label="Resumo do catálogo" aria-busy={carregando} className="grid grid-cols-3 divide-x divide-border border-y border-border py-4">
    {[
      { label: "Peças", valor: resumo.total },
      { label: "Fabricantes", valor: resumo.fabricantes },
      { label: "Categorias", valor: resumo.categorias },
    ].map(({ label, valor }) => <div key={label} className="flex flex-col-reverse gap-0.5 px-3 first:pl-0 sm:px-7">
      <dt className="text-xs text-muted-foreground sm:text-sm">{label}</dt>
      <dd className="text-2xl font-bold tabular-nums text-foreground sm:text-3xl">{carregando ? <span className="inline-block h-8 w-12 animate-pulse rounded bg-secondary align-middle" aria-hidden="true" /> : erro ? "—" : nf.format(valor)}{carregando && <span className="sr-only">carregando</span>}</dd>
    </div>)}
  </dl>;
}
