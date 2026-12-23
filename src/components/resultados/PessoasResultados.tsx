import { useMemo, useState } from "react";
import { FOCO, FotoPessoa } from "@/components/resultados/pecas";
import { cn } from "@/lib/utils";
import type { Pessoa, Produto } from "@/lib/resultados";

interface Relacao extends Pessoa {
  slug: string;
  produto: string;
}

/** Quem está em cada produto. É um mapa de atuação, sem número por pessoa. */
export function PessoasResultados({ produtos, onAbrir }: { produtos: Produto[]; onAbrir: (slug: string) => void }) {
  const pessoas = useMemo(() => {
    const mapa = new Map<string, Relacao[]>();
    for (const p of produtos) {
      for (const x of p.pessoas) mapa.set(x.nome, [...(mapa.get(x.nome) ?? []), { ...x, slug: p.slug, produto: p.nome }]);
    }
    return [...mapa.entries()].sort(
      ([a, x], [b, y]) => Number(Boolean(y[0].time)) - Number(Boolean(x[0].time)) || a.localeCompare(b, "pt-BR"),
    );
  }, [produtos]);
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const [nome, relacoes] = pessoas.find(([n]) => n === escolhida) ?? pessoas[0] ?? ["", []];

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_26rem] lg:gap-16">
      <ul className="flex flex-wrap content-start gap-x-4 gap-y-6">
        {pessoas.map(([n, [primeira]]) => (
          <li key={n}>
            <button type="button" aria-pressed={n === nome} onClick={() => setEscolhida(n)} className={cn(FOCO, "group w-20 text-center")}>
              <FotoPessoa
                pessoa={{ nome: n, time: primeira.time }}
                className={cn(
                  "mx-auto h-16 w-16 transition-[opacity,transform,box-shadow] duration-300 ease-apple group-hover:scale-105 motion-reduce:transition-none",
                  n === nome && "ring-2 ring-[hsl(var(--chart-1))] ring-offset-4 ring-offset-background",
                )}
              />
              <span className={cn("mt-3 block font-roboto text-xs", n === nome ? "font-medium text-foreground" : "text-muted-foreground")}>
                {n.split(" ").slice(0, n.startsWith("Ana ") ? 2 : 1).join(" ")}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <section aria-live="polite" key={nome} className="animate-in fade-in duration-500 motion-reduce:animate-none">
        <h3 className="font-anek text-3xl font-bold leading-tight text-foreground md:text-4xl">{nome}</h3>
        <ul className="mt-6 border-b">
          {relacoes.map((r) => (
            <li key={r.slug} className="border-t">
              <button type="button" onClick={() => onAbrir(r.slug)} className={cn(FOCO, "group flex w-full items-baseline justify-between gap-6 py-3 text-left")}>
                <span className="font-anek text-lg font-bold text-foreground transition-transform duration-300 group-hover:translate-x-1">{r.produto}</span>
                <span className="text-right font-roboto text-sm text-muted-foreground">
                  {r.papel}
                  {r.situacao === "atuou" && <span className="block text-xs">Já atuou{r.periodo && ` (${r.periodo})`}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
