import { SITE_URL, urlDaPeca } from "@/lib/seo";
import type { Peca } from "@/lib/pecas";

/** Segredos que a integração precisa. Os valores ficam só no servidor (Segredos do Lovable Cloud), nunca no código. */
export const SEGREDOS_INSTAGRAM = ["INSTAGRAM_ACCESS_TOKEN", "INSTAGRAM_ACCOUNT_ID"] as const;

export const LIMITE_LEGENDA = 2200;

const marcadores = (categoria: string) => {
  const base = ["#pecatem", "#autopecas", "#volkswagen"];
  const extra = categoria ? [`#${categoria.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase()}`] : [];
  return [...base, ...extra].filter((m) => m.length > 1).join(" ");
};

/** Legenda pronta a partir de uma peça. Só usa dados que a peça tem. */
export function montarLegenda(peca: Pick<Peca, "codigo" | "nome" | "fabricante" | "categoria" | "codigo_original" | "preco">) {
  const linhas = [
    `🔧 ${peca.nome}`,
    `Código PeçaTem: ${peca.codigo}`,
    peca.codigo_original ? `Código original: ${peca.codigo_original}` : "",
    peca.fabricante ? `Fabricante: ${peca.fabricante}` : "",
    peca.categoria ? `Categoria: ${peca.categoria}` : "",
    peca.preco !== null ? `Preço de referência: ${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(peca.preco)}` : "",
    "",
    "Confirme a compatibilidade pelo código original antes de comprar.",
    `👉 ${urlDaPeca(peca.codigo).replace(SITE_URL, "pecatem.app")}`,
    "",
    marcadores(peca.categoria),
  ];
  return linhas.filter((l, i) => l !== "" || linhas[i - 1] !== "").join("\n").trim().slice(0, LIMITE_LEGENDA);
}

export function validarPublicacao(imagemUrl: string, legenda: string) {
  if (!/^https:\/\/[^\s]+$/i.test(imagemUrl.trim())) return "Informe o endereço (https) de uma imagem pública, em JPG ou PNG.";
  if (!legenda.trim()) return "Escreva a legenda.";
  if (legenda.length > LIMITE_LEGENDA) return `A legenda passa de ${LIMITE_LEGENDA} caracteres.`;
  return null;
}
