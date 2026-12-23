import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { TEXTO } from "@/components/resultados/pecas";
import { textoDoNumero, type Produto } from "@/lib/resultados";

const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function TodosOsNumeros({ produtos }: { produtos: Produto[] }) {
  const [busca, setBusca] = useState("");
  const linhas = useMemo(
    () =>
      produtos.flatMap((p) =>
        p.indicadores.map((i) => ({ produto: p.nome, ...i, procura: normalizar(`${p.nome} ${i.rotulo} ${i.detalhe ?? ""} ${i.fonte}`) })),
      ),
    [produtos],
  );
  const visiveis = linhas.filter((l) => l.procura.includes(normalizar(busca.trim())));
  return (
    <div>
      <Input
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar produto, número ou fonte"
        aria-label="Buscar produto, número ou fonte"
        className="max-w-md"
      />
      <p role="status" className={`mt-3 ${TEXTO}`}>
        {visiveis.length} {visiveis.length === 1 ? "número" : "números"}
      </p>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[46rem] font-roboto text-sm">
          <thead>
            <tr className="text-left text-muted-foreground">
              {["Produto", "Número", "Valor", "Período", "Fonte"].map((c) => (
                <th key={c} scope="col" className={`pb-3 pr-6 font-medium ${c === "Valor" ? "text-right" : ""}`}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visiveis.map((l) => (
              <tr key={`${l.produto}-${l.rotulo}-${l.periodo}`} className="border-t align-top transition-colors hover:bg-muted/40">
                <td className="py-3 pr-6 font-medium text-foreground">{l.produto}</td>
                <td className="py-3 pr-6 text-foreground">
                  {l.rotulo}
                  {l.detalhe && <span className="block text-muted-foreground">{l.detalhe}</span>}
                </td>
                <td className="whitespace-nowrap py-3 pr-6 text-right font-medium tabular-nums text-foreground">{textoDoNumero(l)}</td>
                <td className="py-3 pr-6 text-muted-foreground">{l.periodo}</td>
                <td className="py-3 text-muted-foreground">{l.fonte}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
