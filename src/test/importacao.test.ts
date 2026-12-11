import { describe, expect, it } from "vitest";
import {
  decodificarTexto, detectarDelimitador, ErroImportacao, mesclarComExistentes,
  modeloCsv, parseDelimitado, tabelaParaPecas, textoParaPecas,
} from "@/lib/importacao";

describe("detectarDelimitador", () => {
  it("reconhece ; , tab e |", () => {
    expect(detectarDelimitador("codigo;nome\nA;B")).toBe(";");
    expect(detectarDelimitador("codigo,nome\nA,B")).toBe(",");
    expect(detectarDelimitador("codigo\tnome\nA\tB")).toBe("\t");
    expect(detectarDelimitador("codigo|nome\nA|B")).toBe("|");
  });
  it("ignora vírgulas dentro de aspas e em textos livres", () => {
    expect(detectarDelimitador('codigo;nome;descricao\nA;B;"x, y, z"\nC;D;"w, k"')).toBe(";");
  });
});

describe("parseDelimitado", () => {
  it("trata aspas, aspas escapadas e quebra de linha dentro do campo", () => {
    const t = 'a;b\r\n"x;y";"ele disse ""oi"""\r\n"linha1\nlinha2";z\r\n';
    expect(parseDelimitado(t, ";")).toEqual([["a", "b"], ["x;y", 'ele disse "oi"'], ["linha1\nlinha2", "z"]]);
  });
  it("aceita arquivo sem quebra de linha final e campos vazios", () => {
    expect(parseDelimitado("a;;c", ";")).toEqual([["a", "", "c"]]);
  });
});

describe("decodificarTexto", () => {
  it("lê UTF-8 e remove BOM", () => {
    const b = new TextEncoder().encode("\uFEFFfiltro de óleo");
    expect(decodificarTexto(b.buffer as ArrayBuffer)).toBe("filtro de óleo");
  });
  it("cai para Windows-1252 quando não é UTF-8", () => {
    const b = new Uint8Array([0x66, 0x69, 0x6c, 0x74, 0x72, 0x6f, 0x20, 0x64, 0x65, 0x20, 0xf3, 0x6c, 0x65, 0x6f]); // "filtro de óleo" em cp1252
    expect(decodificarTexto(b.buffer)).toBe("filtro de óleo");
  });
});

describe("tabelaParaPecas", () => {
  it("reconhece cabeçalhos com acento, maiúsculas e sinônimos", () => {
    const r = tabelaParaPecas([["Código", "Nome da Peça", "Marca", "Grupo", "Descrição"], ["FO-1", "Filtro", "Bosch", "Filtros", "Para 1.0"]]);
    expect(r.colunas).toEqual(["codigo", "nome", "fabricante", "categoria", "descricao"]);
    expect(r.pecas).toEqual([{ codigo: "FO-1", nome: "Filtro", fabricante: "Bosch", categoria: "Filtros", descricao: "Para 1.0" }]);
  });
  it("aceita só codigo e nome e converte números e datas de planilha", () => {
    const r = tabelaParaPecas([["codigo", "nome"], [4521, "Vela"], ["  X-9  ", " Correia "]]);
    expect(r.colunas).toEqual(["codigo", "nome"]);
    expect(r.pecas).toEqual([{ codigo: "4521", nome: "Vela" }, { codigo: "X-9", nome: "Correia" }]);
  });
  it("recusa arquivo sem as colunas obrigatórias", () => {
    expect(() => tabelaParaPecas([["a", "b"], ["1", "2"]])).toThrow(ErroImportacao);
    expect(() => tabelaParaPecas([["codigo", "fabricante"], ["1", "2"]])).toThrow(/obrigat/);
  });
  it("recusa arquivo vazio ou só com cabeçalho", () => {
    expect(() => tabelaParaPecas([])).toThrow(/vazio/);
    expect(() => tabelaParaPecas([["codigo", "nome"]])).toThrow(/só o cabeçalho/);
  });
  it("registra linhas sem código/nome e códigos repetidos, mantendo o número da linha original", () => {
    const r = tabelaParaPecas([
      ["codigo", "nome"],
      ["A1", "Primeira"],
      [],                    // linha 3 vazia: ignorada sem erro
      ["", "Sem código"],    // linha 4
      ["A2", ""],            // linha 5
      ["A1", "Repetida"],    // linha 6
    ]);
    expect(r.pecas).toEqual([{ codigo: "A1", nome: "Primeira" }]);
    expect(r.erros.map((e) => e.linha)).toEqual([4, 5, 6]);
    expect(r.erros[2]?.mensagem).toMatch(/linha 2/);
  });
  it("rejeita textos enormes", () => {
    const r = tabelaParaPecas([["codigo", "nome"], ["A", "x".repeat(201)]]);
    expect(r.pecas).toHaveLength(0);
    expect(r.erros[0]?.mensagem).toMatch(/nome/);
  });
  it("não deixa o texto virar fórmula nem HTML: guarda como texto puro", () => {
    const r = tabelaParaPecas([["codigo", "nome"], ["=1+1", "<img src=x onerror=alert(1)>"]]);
    expect(r.pecas[0]).toEqual({ codigo: "=1+1", nome: "<img src=x onerror=alert(1)>" });
  });
});

describe("textoParaPecas / modelo", () => {
  it("o modelo para download é lido sem erros pelo próprio importador", () => {
    const r = textoParaPecas(modeloCsv().replace(/^\uFEFF/, ""));
    expect(r.erros).toEqual([]);
    expect(r.pecas).toHaveLength(2);
  });
  it("lê TXT separado por tab", () => {
    const r = textoParaPecas("codigo\tnome\tfabricante\nPF-1\tPastilha\tCobreq\n");
    expect(r.pecas).toEqual([{ codigo: "PF-1", nome: "Pastilha", fabricante: "Cobreq" }]);
  });
});

describe("mesclarComExistentes", () => {
  it("célula vazia mantém o valor já cadastrado; preenchida sobrescreve", () => {
    const existentes = new Map([["A", { fabricante: "Bosch", categoria: "Filtros", descricao: "antiga" }]]);
    const r = mesclarComExistentes(
      [{ codigo: "A", nome: "Novo nome", fabricante: "", categoria: "Freios" }, { codigo: "B", nome: "Outra", fabricante: "" }],
      existentes, ["codigo", "nome", "fabricante", "categoria"],
    );
    expect(r[0]).toEqual({ codigo: "A", nome: "Novo nome", fabricante: "Bosch", categoria: "Freios", descricao: "antiga" });
    expect(r[1]).toEqual({ codigo: "B", nome: "Outra", fabricante: "" });
  });
});

describe("planilha XLSX típica", () => {
  it("lê o que a biblioteca devolve: números, vazios (null), linha em branco e repetidos", () => {
    const tabela = [
      ["Código", "Nome da peça", "Fabricante", "Categoria", "Descrição"],
      [4521, "Filtro de óleo", "Bosch", "Filtros", "Motores 1.0 a 2.0"],
      ["PF-1180", "Pastilha de freio", "Cobreq", null, null],
      [null, null, null, null, null],
      ["VL-3302", "Vela de ignição", "NGK", "Ignição", "Platina"],
      ["PF-1180", "Repetida", "X", "Y", "Z"],
    ];
    const r = tabelaParaPecas(tabela);
    expect(r.pecas.map((p) => p.codigo)).toEqual(["4521", "PF-1180", "VL-3302"]);
    expect(r.pecas[1]).toEqual({ codigo: "PF-1180", nome: "Pastilha de freio", fabricante: "Cobreq", categoria: "", descricao: "" });
    expect(r.erros).toHaveLength(1);
    expect(r.erros[0]?.linha).toBe(6);
  });
});

describe("campos adicionais", () => {
  it.each(["codigo_original", "código original", "original", "oem"])("aceita código original por %s", (cabecalho) => {
    const r = tabelaParaPecas([["codigo", "nome", cabecalho], ["A", "Filtro", "OEM-1"]]);
    expect(r.pecas[0]?.codigo_original).toBe("OEM-1");
  });
  it.each(["preco", "preço", "valor"])("aceita preço por %s", (cabecalho) => {
    const r = tabelaParaPecas([["codigo", "nome", cabecalho], ["A", "Filtro", "1.234,56"], ["B", "Vela", "1234.56"], ["C", "Correia", 0], ["D", "Pastilha", null]]);
    expect(r.erros).toEqual([]);
    expect(r.pecas.map((p) => p.preco)).toEqual([1234.56, 1234.56, 0, null]);
  });
  it.each(["abc", "-1", "-1,00", "1.23,45", "12.345", "NaN", "Infinity", "100000000.00"])("preço %s causa erro na linha, sem importar a peça", (preco) => {
    const r = tabelaParaPecas([["codigo", "nome", "preco"], ["A", "Filtro", preco], ["B", "Vela", "10,50"]]);
    expect(r.erros).toHaveLength(1);
    expect(r.erros[0]?.linha).toBe(2);
    expect(r.erros[0]?.mensagem).toMatch(/Preço/);
    expect(r.pecas.map((p) => p.codigo)).toEqual(["B"]);
  });
  it.each(["imagem_url", "imagem", "foto"])("aceita HTTPS em %s", (cabecalho) => {
    const r = tabelaParaPecas([["codigo", "nome", cabecalho], ["A", "Filtro", "https://example.com/a.jpg"]]);
    expect(r.pecas[0]?.imagem_url).toBe("https://example.com/a.jpg");
  });
  it.each(["fonte_url", "fonte"])("aceita HTTPS em %s", (cabecalho) => {
    const r = tabelaParaPecas([["codigo", "nome", cabecalho], ["A", "Filtro", "https://example.com/a"]]);
    expect(r.pecas[0]?.fonte_url).toBe("https://example.com/a");
  });
  it.each(["imagem_url", "fonte_url"])("recusa URL sem HTTPS em %s e aceita célula vazia", (campo) => {
    const r = tabelaParaPecas([["codigo", "nome", campo], ["A", "Filtro", "http://example.com/a"], ["B", "Vela", "javascript:alert(1)"], ["C", "Correia", ""]]);
    expect(r.erros.map((e) => e.linha)).toEqual([2, 3]);
    expect(r.pecas.map((p) => p.codigo)).toEqual(["C"]);
  });
  it("atualizar preserva os quatro campos vazios e colunas ausentes", () => {
    const atual = { codigo_original: "OEM", preco: 1234.56, imagem_url: "https://example.com/a.jpg", fonte_url: "https://example.com/a" };
    const existentes = new Map([["A", atual]]);
    const r = mesclarComExistentes([{ codigo: "A", nome: "Filtro", codigo_original: "", preco: null, imagem_url: "", fonte_url: "" }], existentes, ["codigo", "nome", "codigo_original", "preco", "imagem_url", "fonte_url"]);
    expect(r[0]).toEqual({ codigo: "A", nome: "Filtro", ...atual });
    expect(mesclarComExistentes([{ codigo: "A", nome: "Filtro" }], existentes, ["codigo", "nome"])[0]).toEqual({ codigo: "A", nome: "Filtro", ...atual });
  });
  it("atualizar sobrescreve valores preenchidos, inclusive preço zero", () => {
    const existentes = new Map([["A", { codigo_original: "OEM", preco: 100, imagem_url: "https://example.com/antiga.jpg", fonte_url: "https://example.com/antiga" }]]);
    const nova = { codigo: "A", nome: "Filtro", codigo_original: "NOVO", preco: 0, imagem_url: "https://example.com/nova.jpg", fonte_url: "https://example.com/nova" };
    expect(mesclarComExistentes([nova], existentes, ["codigo", "nome", "codigo_original", "preco", "imagem_url", "fonte_url"])[0]).toEqual(nova);
  });
  it("o modelo contém os quatro campos opcionais e preço brasileiro válido", () => {
    const r = textoParaPecas(modeloCsv().replace(/^\uFEFF/, ""));
    expect(r.colunas).toEqual(["codigo", "nome", "fabricante", "categoria", "descricao", "codigo_original", "preco", "imagem_url", "fonte_url"]);
    expect(r.pecas[0]?.preco).toBe(1234.56);
    expect(r.pecas[1]?.preco).toBeNull();
    expect(r.erros).toEqual([]);
  });
});
