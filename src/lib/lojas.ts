export type LinkLoja = { loja: string; url: string; direto: boolean };

type PecaLoja = { nome: string; codigo_original?: string | null; fonte_url?: string | null };

function slug(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, "-");
}

function termoDeBusca(p: PecaLoja) {
  const codigo = (p.codigo_original ?? "").trim();
  const base = p.nome.replace(" — ", " ");
  return codigo ? `${codigo} ${base}` : base;
}

function hostDe(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

export function urlMercadoLivre(p: PecaLoja) {
  return `https://lista.mercadolivre.com.br/${slug(termoDeBusca(p))}`;
}

export function linksDeCompra(p: PecaLoja): LinkLoja[] {
  const links: LinkLoja[] = [];
  const fonte = (p.fonte_url ?? "").trim();
  const host = fonte ? hostDe(fonte) : "";
  const ml = host.endsWith("mercadolivre.com.br");
  if (ml) links.push({ loja: "Mercado Livre", url: fonte, direto: true });
  if (host === "pecas.vw.com.br") links.push({ loja: "Peças VW (site oficial)", url: fonte, direto: true });
  if (!ml) links.push({ loja: "Mercado Livre", url: urlMercadoLivre(p), direto: false });
  links.push({ loja: "Google Shopping", url: `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(termoDeBusca(p))}`, direto: false });
  return links;
}
