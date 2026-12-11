import type { Peca } from "@/lib/pecas";

export const SITE_URL = "https://pecatem.app";

export function urlDaPeca(codigo: string) {
  return `${SITE_URL}/peca/${encodeURIComponent(codigo)}`;
}

function escaparXml(texto: string) {
  return texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/** sitemap.xml com a página inicial e uma entrada por peça. */
export function montarSitemap(pecas: { codigo: string; created_at?: string }[]) {
  const itens = [
    `<url><loc>${SITE_URL}/</loc></url>`,
    ...pecas.map((p) => {
      const data = p.created_at ? `<lastmod>${escaparXml(p.created_at.slice(0, 10))}</lastmod>` : "";
      return `<url><loc>${escaparXml(urlDaPeca(p.codigo))}</loc>${data}</url>`;
    }),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${itens.join("\n")}\n</urlset>\n`;
}

/** Descrição curta (até ~155 caracteres) para os buscadores. */
export function descricaoDaPeca(peca: Pick<Peca, "nome" | "codigo" | "fabricante" | "categoria" | "descricao">) {
  const partes = [peca.nome, `código ${peca.codigo}`, peca.fabricante && `fabricante ${peca.fabricante}`, peca.categoria && `categoria ${peca.categoria}`].filter(Boolean);
  const base = peca.descricao?.trim() ? `${peca.nome}. ${peca.descricao.trim()}` : `${partes.join(" · ")} no PeçaTem.`;
  return base.length > 155 ? `${base.slice(0, 152).trimEnd()}…` : base;
}

/** Dados estruturados (schema.org/Product). O preço só entra quando existe. */
export function jsonLdPeca(peca: Peca) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: peca.nome,
    sku: peca.codigo,
    ...(peca.codigo_original ? { mpn: peca.codigo_original } : {}),
    ...(peca.fabricante ? { brand: { "@type": "Brand", name: peca.fabricante } } : {}),
    ...(peca.categoria ? { category: peca.categoria } : {}),
    ...(peca.imagem_url ? { image: peca.imagem_url } : {}),
    description: descricaoDaPeca(peca),
    url: urlDaPeca(peca.codigo),
    ...(peca.preco !== null ? { offers: { "@type": "Offer", price: peca.preco, priceCurrency: "BRL", url: urlDaPeca(peca.codigo) } } : {}),
  };
}
