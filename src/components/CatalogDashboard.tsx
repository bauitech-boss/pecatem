import { Package, Factory, Layers } from "lucide-react";
import { resumoCatalogo } from "@/lib/catalogo";
import type { Peca } from "@/lib/pecas";

export function CatalogDashboard({ pecas, carregando, erro }: { pecas: Peca[]; carregando: boolean; erro: boolean }) {
  const resumo = resumoCatalogo(pecas);
  return <section aria-label="Resumo do catálogo" className="grid grid-cols-3 divide-x divide-border border-y border-border py-5">
    {[
      { label: "Peças cadastradas", valor: resumo.total, Icon: Package },
      { label: "Fabricantes", valor: resumo.fabricantes, Icon: Factory },
      { label: "Categorias", valor: resumo.categorias, Icon: Layers },
    ].map(({ label, valor, Icon }) => <div key={label} className="flex flex-col gap-2 px-3 first:pl-0 sm:px-7">
      <Icon className="h-5 w-5 text-accent" />
      <span className="text-3xl font-bold tabular-nums text-foreground">{carregando ? "…" : erro ? "—" : valor}</span>
      <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
    </div>)}
  </section>;
}