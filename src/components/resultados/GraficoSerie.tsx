import { useState } from "react";
import { Escolha, FOCO, NumeroVivo, TEXTO } from "@/components/resultados/pecas";
import { cn } from "@/lib/utils";
import { formatar, type Formato } from "@/lib/resultados";

type Forma = "colunas" | "linha" | "acumulado" | "tabela";
const FORMAS: { valor: Forma; nome: string }[] = [
  { valor: "colunas", nome: "Colunas" },
  { valor: "linha", nome: "Linha" },
  { valor: "acumulado", nome: "Acumulado" },
  { valor: "tabela", nome: "Tabela" },
];

export interface SerieDoGrafico {
  titulo: string;
  formato: Formato;
  fonte?: string;
  tipo?: "mensal" | "categorias";
  // O modo não estrito do TypeScript deixa opcionais os campos vindos do zod.
  pontos: { rotulo?: string; valor?: number; parcial?: boolean }[];
}

const HACHURA = "repeating-linear-gradient(135deg, transparent 0 4px, hsl(var(--background) / 0.55) 4px 7px)";

export function GraficoSerie({ titulo, formato, fonte, tipo = "categorias", pontos }: SerieDoGrafico) {
  const mensal = tipo === "mensal";
  const [forma, setForma] = useState<Forma>("colunas");
  const [foco, setFoco] = useState(() => pontos.reduce((m, p, i) => (p.valor > pontos[m].valor ? i : m), 0));

  let soma = 0;
  const valores = pontos.map((p) => (forma === "acumulado" ? (soma += p.valor) : p.valor));
  const total = pontos.reduce((t, p) => t + p.valor, 0);
  const maior = Math.max(...valores, 1);
  const atual = Math.min(foco, pontos.length - 1);
  const ponto = pontos[atual];
  const anterior = pontos[atual - 1];

  let leitura = "";
  if (forma === "acumulado") leitura = `Total até ${ponto.rotulo}`;
  else if (ponto.parcial) leitura = "Mês incompleto";
  else if (mensal && anterior && !anterior.parcial && anterior.valor > 0) {
    const variacao = (ponto.valor / anterior.valor - 1) * 100;
    leitura = `${variacao >= 0 ? "+" : "−"}${formatar(Math.abs(variacao), "percentual")} sobre ${anterior.rotulo}`;
  } else if (!mensal && (formato === "moeda" || formato === "inteiro")) {
    leitura = `${formatar((ponto.valor / total) * 100, "percentual")} do total`;
  }

  const x = (i: number) => ((i + 0.5) / pontos.length) * 100;
  const y = (v: number) => 100 - (Math.max(v, 0) / maior) * 100;
  const traco = valores.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  const emLinha = forma === "linha" || forma === "acumulado";

  return (
    <figure>
      <figcaption className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <h3 className="font-anek text-2xl font-bold text-foreground">{titulo}</h3>
        <Escolha<Forma>
          rotulo={`Forma de ver ${titulo}`}
          opcoes={mensal ? FORMAS : FORMAS.filter((f) => f.valor === "colunas" || f.valor === "tabela")}
          valor={forma}
          onChange={setForma}
        />
      </figcaption>

      {forma === "tabela" ? (
        <table className="mt-6 w-full max-w-md font-roboto text-sm">
          <tbody>
            {pontos.map((p) => (
              <tr key={p.rotulo} className="border-t">
                <th scope="row" className="py-2.5 text-left font-normal text-muted-foreground">
                  {p.rotulo}
                  {p.parcial && " (incompleto)"}
                </th>
                <td className="py-2.5 text-right tabular-nums text-foreground">{formatar(p.valor, formato)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <>
          <p className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-roboto text-sm text-muted-foreground">{ponto.rotulo}</span>
            <NumeroVivo valor={valores[atual]} formato={formato} className="font-anek text-4xl font-bold leading-none text-foreground" />
            <span className={TEXTO}>{leitura}</span>
          </p>
          <div className="-mx-1 mt-6 overflow-x-auto px-1 pb-1">
            <div className="relative" style={{ minWidth: pontos.length * 34 }}>
              {emLinha && (
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-2 h-60">
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-full w-full overflow-visible">
                    {forma === "acumulado" && (
                      <path d={`${traco} L${x(pontos.length - 1)} 100 L${x(0)} 100 Z`} className="fill-[hsl(var(--chart-1)/0.15)]" />
                    )}
                    <path d={traco} fill="none" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" className="stroke-[hsl(var(--chart-1))]" />
                  </svg>
                  {valores.map((v, i) => (
                    <span
                      key={pontos[i].rotulo}
                      className={cn(
                        "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[hsl(var(--chart-1))] transition-all",
                        i === atual ? "h-4 w-4 bg-[hsl(var(--chart-1))]" : "h-2.5 w-2.5 bg-background",
                      )}
                      style={{ left: `${x(i)}%`, top: `${y(v)}%` }}
                    />
                  ))}
                </div>
              )}
              <ul className="flex border-b">
                {pontos.map((p, i) => (
                  <li key={p.rotulo} className="min-w-0 flex-1">
                    <button
                      type="button"
                      aria-pressed={i === atual}
                      aria-label={`${p.rotulo}: ${formatar(valores[i], formato)}${p.parcial ? ", mês incompleto" : ""}`}
                      onMouseEnter={() => setFoco(i)}
                      onFocus={() => setFoco(i)}
                      onClick={() => setFoco(i)}
                      className="flex h-[15.5rem] w-full items-end justify-center px-[2px] pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      {!emLinha && (
                        <span
                          className={cn(
                            "block min-h-[2px] w-full max-w-16 rounded-t transition-[height,background-color] duration-500 ease-apple motion-reduce:transition-none",
                            i === atual ? "bg-[hsl(var(--chart-1))]" : "bg-[hsl(var(--chart-1)/0.4)]",
                          )}
                          style={{ height: `${100 - y(valores[i])}%`, backgroundImage: p.parcial ? HACHURA : undefined }}
                        />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
              <div aria-hidden className="flex">
                {pontos.map((p, i) => (
                  <span
                    key={p.rotulo}
                    className={cn(
                      "min-w-0 flex-1 px-0.5 pt-2 text-center font-roboto text-xs",
                      i === atual ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {p.rotulo}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      {fonte && <p className="mt-4 font-roboto text-xs text-muted-foreground">Fonte: {fonte}.</p>}
    </figure>
  );
}
