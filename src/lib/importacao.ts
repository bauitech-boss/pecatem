// Leitura de arquivos CSV, TXT e XLSX para cadastro de peças em lote.
// Tudo aqui é função pura (exceto lerArquivo), para poder ser testado sem navegador.

export const CAMPOS = ["codigo", "nome", "fabricante", "categoria", "descricao", "codigo_original", "preco", "imagem_url", "fonte_url"] as const;
export type Campo = (typeof CAMPOS)[number];

export const LIMITE_LINHAS = 5000;
export const LIMITE_BYTES = 5 * 1024 * 1024;

const LIMITE_TEXTO: Record<Campo, number> = { codigo: 64, nome: 200, fabricante: 120, categoria: 120, descricao: 2000, codigo_original: 64, preco: 32, imagem_url: 2000, fonte_url: 2000 };

// Nomes de coluna aceitos (já sem acento, minúsculos e sem símbolos).
const SINONIMOS: Record<Campo, string[]> = {
  codigo: ["codigo", "cod", "referencia", "ref", "sku", "partnumber", "pn", "codigodapeca"],
  nome: ["nome", "nomedapeca", "peca", "produto", "titulo"],
  fabricante: ["fabricante", "marca"],
  categoria: ["categoria", "grupo", "tipo", "familia"],
  descricao: ["descricao", "descricaodapeca", "detalhes", "observacao", "observacoes", "obs"],
  codigo_original: ["codigooriginal", "original", "oem"],
  preco: ["preco", "valor"],
  imagem_url: ["imagemurl", "imagem", "foto"],
  fonte_url: ["fonteurl", "fonte"],
};

export type PecaImportada = { codigo: string; nome: string; preco?: number | null } & Partial<Record<Exclude<Campo, "codigo" | "nome" | "preco">, string>>;
export type ValoresExistentes = Partial<Omit<PecaImportada, "codigo" | "nome">>;
export type ErroLinha = { linha: number; mensagem: string };
export type ResultadoLeitura = { colunas: Campo[]; pecas: PecaImportada[]; erros: ErroLinha[]; linhasLidas: number };

export class ErroImportacao extends Error {}

/** Aceita decimal com ponto ou formato brasileiro, sem arredondar entradas inválidas. */
export function lerPreco(valor: string): number | null {
  const texto = valor.trim();
  if (!texto) return null;
  if (!/^(?:\d+(?:\.\d{1,2})?|(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2})$/.test(texto)) {
    throw new ErroImportacao("Preço inválido ou negativo. Use 1.234,56 ou 1234.56.");
  }
  const numero = Number(texto.includes(",") ? texto.replace(/\./g, "").replace(",", ".") : texto);
  if (!Number.isFinite(numero) || numero < 0 || numero > 99999999.99) {
    throw new ErroImportacao("Preço fora do intervalo permitido (0 a 99.999.999,99).");
  }
  return numero;
}

export function normalizarCabecalho(valor: string): string {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Converte os bytes do arquivo em texto: UTF-8 e, se não for válido, Windows-1252 (padrão do Excel no Brasil). */
export function decodificarTexto(buffer: ArrayBuffer): string {
  let texto: string;
  try {
    texto = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    texto = new TextDecoder("windows-1252").decode(buffer);
  }
  return texto.replace(/^\uFEFF/, "");
}

/** Descobre se o separador é tab, ponto e vírgula, barra vertical ou vírgula, olhando as primeiras linhas. */
export function detectarDelimitador(texto: string): string {
  const candidatos = ["\t", ";", "|", ","];
  const linhas = texto.split(/\r\n|\n|\r/).filter((l) => l.trim() !== "").slice(0, 5);
  if (linhas.length === 0) return ",";
  const pontuacao = candidatos.map((d) => {
    const contagens = linhas.map((l) => {
      let dentro = false, n = 0;
      for (const ch of l) { if (ch === '"') dentro = !dentro; else if (ch === d && !dentro) n++; }
      return n;
    });
    const primeira = contagens[0] ?? 0;
    const consistente = primeira > 0 && contagens.every((c) => c === primeira);
    return { d, primeira, consistente };
  });
  const escolhido = pontuacao.filter((p) => p.consistente).sort((a, b) => b.primeira - a.primeira)[0]
    ?? pontuacao.filter((p) => p.primeira > 0).sort((a, b) => b.primeira - a.primeira)[0];
  return escolhido?.d ?? ",";
}

/** Lê texto delimitado respeitando aspas ("a;b", "" dentro de aspas e quebras de linha dentro do campo). */
export function parseDelimitado(texto: string, delimitador: string): string[][] {
  const linhas: string[][] = [];
  let linha: string[] = [];
  let campo = "";
  let dentro = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (dentro) {
      if (ch === '"') {
        if (texto[i + 1] === '"') { campo += '"'; i++; } else dentro = false;
      } else campo += ch;
    } else if (ch === '"' && campo === "") {
      dentro = true;
    } else if (ch === delimitador) {
      linha.push(campo); campo = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      linhas.push(linha); linha = [];
    } else campo += ch;
  }
  if (campo !== "" || linha.length > 0) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

function celulaParaTexto(valor: unknown): string {
  if (valor === null || valor === undefined) return "";
  if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? "" : valor.toISOString().slice(0, 10);
  if (typeof valor === "number") return String(valor);
  if (typeof valor === "boolean") return valor ? "Sim" : "Não";
  return String(valor).replace(/\u00a0/g, " ").trim();
}

/** Transforma uma tabela (primeira linha = cabeçalho) em peças válidas e uma lista de problemas por linha. */
export function tabelaParaPecas(tabela: unknown[][]): ResultadoLeitura {
  const linhasComNumero = tabela.map((cels, i) => ({ linha: i + 1, cels: cels.map(celulaParaTexto) }))
    .filter(({ cels }) => cels.some((c) => c !== ""));
  if (linhasComNumero.length === 0) throw new ErroImportacao("O arquivo está vazio.");

  const [cabecalho, ...dados] = linhasComNumero;
  if (!cabecalho) throw new ErroImportacao("O arquivo está vazio.");
  const indice = new Map<Campo, number>();
  cabecalho.cels.forEach((titulo, i) => {
    const chave = normalizarCabecalho(titulo);
    const campo = CAMPOS.find((c) => SINONIMOS[c].includes(chave));
    if (campo && !indice.has(campo)) indice.set(campo, i);
  });
  if (!indice.has("codigo") || !indice.has("nome")) {
    throw new ErroImportacao(
      "Não encontrei as colunas obrigatórias na primeira linha. Ela precisa ter “codigo” e “nome” (opcionais: fabricante, categoria, descricao, codigo_original, preco, imagem_url, fonte_url).",
    );
  }
  if (dados.length === 0) throw new ErroImportacao("O arquivo tem só o cabeçalho, sem nenhuma peça.");
  if (dados.length > LIMITE_LINHAS) {
    throw new ErroImportacao(`O arquivo tem ${dados.length} linhas. O limite é ${LIMITE_LINHAS} por importação; divida em arquivos menores.`);
  }

  const colunas = CAMPOS.filter((c) => indice.has(c));
  const pecas: PecaImportada[] = [];
  const erros: ErroLinha[] = [];
  const vistos = new Map<string, number>();

  for (const { linha, cels } of dados) {
    const registro: Partial<Record<Campo, string>> = {};
    for (const campo of colunas) registro[campo] = cels[indice.get(campo) ?? -1] ?? "";
    const codigo = registro.codigo ?? "";
    const nome = registro.nome ?? "";

    if (!codigo) { erros.push({ linha, mensagem: "Sem código." }); continue; }
    if (!nome) { erros.push({ linha, mensagem: `Sem nome (código ${codigo}).` }); continue; }
    const longo = colunas.find((c) => (registro[c] ?? "").length > LIMITE_TEXTO[c]);
    if (longo) { erros.push({ linha, mensagem: `Texto grande demais em “${longo}” (máximo ${LIMITE_TEXTO[longo]} caracteres).` }); continue; }
    const urlInvalida = (["imagem_url", "fonte_url"] as const).find((c) => registro[c] && !registro[c]?.startsWith("https://"));
    if (urlInvalida) { erros.push({ linha, mensagem: `“${urlInvalida}” deve começar com https://.` }); continue; }
    let preco: number | null = null;
    try { preco = lerPreco(registro.preco ?? ""); }
    catch (e) { erros.push({ linha, mensagem: e instanceof Error ? e.message : "Preço inválido." }); continue; }
    const anterior = vistos.get(codigo);
    if (anterior !== undefined) {
      erros.push({ linha, mensagem: `Código ${codigo} repetido no arquivo (já aparece na linha ${anterior}). Linha ignorada.` });
      continue;
    }
    vistos.set(codigo, linha);
    const { preco: _textoPreco, ...textos } = registro;
    pecas.push({ ...textos, codigo, nome, ...(indice.has("preco") ? { preco } : {}) });
  }
  return { colunas, pecas, erros, linhasLidas: dados.length };
}

export function textoParaPecas(texto: string): ResultadoLeitura {
  return tabelaParaPecas(parseDelimitado(texto, detectarDelimitador(texto)));
}

/**
 * No modo "atualizar", célula vazia não deve apagar o que já está cadastrado:
 * completa com o valor atual da peça existente.
 */
export function mesclarComExistentes(
  pecas: PecaImportada[],
  existentes: Map<string, ValoresExistentes>,
  _colunas: Campo[],
): PecaImportada[] {
  return pecas.map((p) => {
    const atual = existentes.get(p.codigo);
    if (!atual) return p;
    const resultado: PecaImportada = { ...p };
    for (const campo of CAMPOS) {
      if (campo === "codigo" || campo === "nome") continue;
      if (campo === "preco") {
        if (resultado.preco == null && atual.preco !== undefined) resultado.preco = atual.preco;
      } else if (!resultado[campo] && atual[campo] !== undefined) {
        resultado[campo] = atual[campo];
      }
    }
    return resultado;
  });
}

export function modeloCsv(): string {
  return "\uFEFF" + [
    "codigo;nome;fabricante;categoria;descricao;codigo_original;preco;imagem_url;fonte_url",
    "EXEMPLO-001;Filtro de óleo;Marca Exemplo;Filtros;Apague estas linhas de exemplo antes de importar;OEM-001;1.234,56;https://example.com/filtro.jpg;https://example.com/filtro",
    "EXEMPLO-002;Pastilha de freio dianteira;Marca Exemplo;Freios;;;;;",
  ].join("\r\n") + "\r\n";
}

export async function lerArquivo(arquivo: File): Promise<ResultadoLeitura> {
  if (arquivo.size > LIMITE_BYTES) throw new ErroImportacao("O arquivo passa de 5 MB. Divida em arquivos menores.");
  const nome = arquivo.name.toLowerCase();
  if (nome.endsWith(".xlsx")) {
    const { readSheet } = await import("read-excel-file/browser");
    let tabela: unknown[][];
    try { tabela = await readSheet(arquivo); } catch { throw new ErroImportacao("Não consegui abrir a planilha. Confira se é um .xlsx válido."); }
    return tabelaParaPecas(tabela);
  }
  if (nome.endsWith(".xls")) throw new ErroImportacao("O formato antigo .xls não é aceito. Salve a planilha como .xlsx ou .csv e tente de novo.");
  if (nome.endsWith(".csv") || nome.endsWith(".txt") || nome.endsWith(".tsv")) {
    return textoParaPecas(decodificarTexto(await arquivo.arrayBuffer()));
  }
  throw new ErroImportacao("Formato não aceito. Use .csv, .txt ou .xlsx.");
}
