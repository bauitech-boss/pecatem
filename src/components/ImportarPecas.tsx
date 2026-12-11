import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, FileUp, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErroImportacao, lerArquivo, mesclarComExistentes, modeloCsv, type ResultadoLeitura, type ValoresExistentes } from "@/lib/importacao";
import { importarPecas, listarTodasPecas, type ModoImportacao } from "@/lib/pecas";

type Previa = { leitura: ResultadoLeitura; novas: number; existentes: number; mapa: Map<string, ValoresExistentes> };

export function ImportarPecas() {
  const qc = useQueryClient();
  const entrada = useRef<HTMLInputElement>(null);
  const [nomeArquivo, setNomeArquivo] = useState("");
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [lendo, setLendo] = useState(false);
  const [modo, setModo] = useState<ModoImportacao>("ignorar");
  const [progresso, setProgresso] = useState<string | null>(null);

  const limpar = () => { setPrevia(null); setErro(null); setNomeArquivo(""); setProgresso(null); if (entrada.current) entrada.current.value = ""; };

  const escolher = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    setNomeArquivo(arquivo.name); setPrevia(null); setErro(null); setLendo(true);
    try {
      const leitura = await lerArquivo(arquivo);
      const atuais = await listarTodasPecas();
      const mapa = new Map(atuais.map((p) => [p.codigo, { fabricante: p.fabricante, categoria: p.categoria, descricao: p.descricao, codigo_original: p.codigo_original, preco: p.preco, imagem_url: p.imagem_url, fonte_url: p.fonte_url }]));
      const existentes = leitura.pecas.filter((p) => mapa.has(p.codigo)).length;
      setPrevia({ leitura, existentes, novas: leitura.pecas.length - existentes, mapa });
    } catch (e) {
      setErro(e instanceof ErroImportacao ? e.message : "Não foi possível ler o arquivo. Confira o formato e tente de novo.");
    } finally { setLendo(false); }
  };

  const importar = useMutation({
    mutationFn: async () => {
      if (!previa) return;
      const { leitura, mapa } = previa;
      const pecas = modo === "atualizar" ? mesclarComExistentes(leitura.pecas, mapa, leitura.colunas) : leitura.pecas;
      await importarPecas(pecas, modo, (n, total) => setProgresso(`Enviando ${n} de ${total}…`));
    },
    onSuccess: () => {
      if (previa) {
        const { novas, existentes } = previa;
        toast.success(modo === "atualizar"
          ? `${novas} peças novas e ${existentes} atualizadas.`
          : `${novas} peças novas cadastradas${existentes ? `; ${existentes} já existiam e foram mantidas.` : "."}`);
      }
      void qc.invalidateQueries({ queryKey: ["pecas"] });
      limpar();
    },
    onError: (e) => { setProgresso(null); toast.error(e instanceof Error ? e.message : "Erro ao importar."); },
  });

  const baixarModelo = () => {
    const url = URL.createObjectURL(new Blob([modeloCsv()], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "modelo-importacao-pecatem.csv"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  const validas = previa?.leitura.pecas.length ?? 0;
  const aImportar = !previa ? 0 : modo === "atualizar" ? validas : previa.novas;

  return (
    <section aria-label="Importar peças em lote" className="mt-6 rounded-lg border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-primary">Importar peças em lote</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Aceita arquivos CSV, TXT (separados por ; , tab ou |) e XLSX, até 5.000 peças e 5 MB. A primeira linha deve ter os nomes das colunas:
            <strong> codigo</strong> e <strong>nome</strong> (obrigatórias), <strong>fabricante</strong>, <strong>categoria</strong>, <strong>descricao</strong>, <strong>codigo_original</strong>, <strong>preco</strong>, <strong>imagem_url</strong> e <strong>fonte_url</strong> (opcionais). Preço aceita 1.234,56 ou 1234.56; URLs devem começar com https://.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={baixarModelo}><Download className="mr-1 h-4 w-4" />Baixar modelo</Button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input ref={entrada} id="arquivo-importacao" type="file" accept=".csv,.txt,.tsv,.xlsx" className="sr-only"
          onChange={(e) => void escolher(e.target.files?.[0])} />
        <Button type="button" variant="outline" disabled={lendo || importar.isPending} onClick={() => entrada.current?.click()}>
          <FileUp className="mr-1 h-4 w-4" />{lendo ? "Lendo…" : "Escolher arquivo"}
        </Button>
        {nomeArquivo && <span className="text-sm text-muted-foreground">{nomeArquivo}</span>}
      </div>

      {erro && <p role="alert" className="mt-4 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{erro}</p>}

      {previa && (
        <div className="mt-5 space-y-4">
          <p className="text-sm">
            <strong>{validas}</strong> peças válidas · <strong>{previa.novas}</strong> novas · <strong>{previa.existentes}</strong> com código já cadastrado
            {previa.leitura.erros.length > 0 && <> · <strong className="text-destructive">{previa.leitura.erros.length}</strong> linhas com problema</>}
          </p>

          {previa.existentes > 0 && (
            <RadioGroup value={modo} onValueChange={(v) => setModo(v as ModoImportacao)} className="gap-2">
              <div className="flex items-center gap-2"><RadioGroupItem value="ignorar" id="modo-ignorar" /><Label htmlFor="modo-ignorar">Manter as peças já cadastradas (importar só as novas)</Label></div>
              <div className="flex items-center gap-2"><RadioGroupItem value="atualizar" id="modo-atualizar" /><Label htmlFor="modo-atualizar">Atualizar as já cadastradas com os dados do arquivo (células vazias mantêm o valor atual)</Label></div>
            </RadioGroup>
          )}

          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader className="bg-muted"><TableRow>
                {previa.leitura.colunas.map((c) => <TableHead key={c} className="capitalize">{c}</TableHead>)}
              </TableRow></TableHeader>
              <TableBody>
                {previa.leitura.pecas.slice(0, 8).map((p) => (
                  <TableRow key={p.codigo}>{previa.leitura.colunas.map((c) => <TableCell key={c} className="max-w-xs truncate">{p[c] ?? ""}</TableCell>)}</TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {validas > 8 && <p className="text-xs text-muted-foreground">Mostrando as 8 primeiras de {validas}.</p>}

          {previa.leitura.erros.length > 0 && (
            <details className="rounded-md border px-3 py-2 text-sm">
              <summary className="cursor-pointer font-medium text-destructive">Ver linhas com problema (não serão importadas)</summary>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {previa.leitura.erros.slice(0, 20).map((e) => <li key={e.linha}>Linha {e.linha}: {e.mensagem}</li>)}
              </ul>
              {previa.leitura.erros.length > 20 && <p className="mt-1 text-muted-foreground">…e mais {previa.leitura.erros.length - 20}.</p>}
            </details>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" disabled={importar.isPending || aImportar === 0} onClick={() => importar.mutate()} className="bg-accent text-accent-foreground hover:bg-accent/90">
              <Upload className="mr-1 h-4 w-4" />{importar.isPending ? "Importando…" : `Importar ${aImportar} peças`}
            </Button>
            <Button type="button" variant="outline" disabled={importar.isPending} onClick={limpar}>Cancelar</Button>
            {progresso && <span className="text-sm text-muted-foreground">{progresso}</span>}
            {aImportar === 0 && !importar.isPending && <span className="text-sm text-muted-foreground">Nada novo para importar.</span>}
          </div>
        </div>
      )}
    </section>
  );
}
