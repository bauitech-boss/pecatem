import { Button } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem } from "@/components/ui/pagination";
import { paginasVisiveis } from "@/lib/paginacao";

export function PaginacaoPecas({ pagina, paginas, onChange }: { pagina: number; paginas: number; onChange: (pagina: number) => void }) {
  return <div className="mt-6 space-y-3 pb-4">
    <p className="text-center text-sm text-muted-foreground" aria-live="polite">Página {pagina} de {paginas}</p>
    <Pagination aria-label="Paginação de peças" className="flex-col items-center gap-3">
      <div className="flex items-center justify-center gap-3">
        <Button type="button" variant="outline" size="sm" disabled={pagina === 1} onClick={() => onChange(pagina - 1)}>Anterior</Button>
        <Button type="button" variant="outline" size="sm" disabled={pagina === paginas} onClick={() => onChange(pagina + 1)}>Próxima</Button>
      </div>
      <PaginationContent className="flex-wrap justify-center gap-1">
        {paginasVisiveis(pagina, paginas).map((n, i) => <PaginationItem key={`${n}-${i}`}>
          {n === "reticencias" ? <span aria-hidden="true" className="flex h-9 w-6 items-center justify-center">…</span> : <Button type="button" variant={n === pagina ? "outline" : "ghost"} size="sm" className="h-9 min-w-9 px-2" aria-label={`Página ${n}`} aria-current={n === pagina ? "page" : undefined} onClick={() => onChange(n)}>{n}</Button>}
        </PaginationItem>)}
      </PaginationContent>
    </Pagination>
  </div>;
}