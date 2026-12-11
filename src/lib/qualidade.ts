import type { Peca } from "@/lib/pecas";

export type Pendencia = "sem_preco" | "sem_foto" | "sem_fabricante" | "sem_codigo_original" | "sem_fonte";

export const pendencias: { chave: Pendencia; label: string; dica: string }[] = [
  { chave: "sem_preco", label: "Sem preço", dica: "Mostram \"Consulte o preço\" no catálogo." },
  { chave: "sem_foto", label: "Sem foto", dica: "Mostram só o ícone de engrenagem." },
  { chave: "sem_fabricante", label: "Sem fabricante", dica: "Ficam fora do filtro por fabricante." },
  { chave: "sem_codigo_original", label: "Sem código original", dica: "Dificultam a busca e a confirmação de compatibilidade." },
  { chave: "sem_fonte", label: "Sem fonte registrada", dica: "Não dá para conferir de onde veio o dado." },
];

const vazio = (valor: string | null | undefined) => !valor || !valor.trim();

export function temPendencia(peca: Pick<Peca, "preco" | "imagem_url" | "fabricante" | "codigo_original" | "fonte_url">, chave: Pendencia) {
  switch (chave) {
    case "sem_preco": return peca.preco === null;
    case "sem_foto": return vazio(peca.imagem_url);
    case "sem_fabricante": return vazio(peca.fabricante);
    case "sem_codigo_original": return vazio(peca.codigo_original);
    case "sem_fonte": return vazio(peca.fonte_url);
  }
}

export function contarPendencias(pecas: Pick<Peca, "preco" | "imagem_url" | "fabricante" | "codigo_original" | "fonte_url">[]) {
  return Object.fromEntries(pendencias.map(({ chave }) => [chave, pecas.filter((p) => temPendencia(p, chave)).length])) as Record<Pendencia, number>;
}
