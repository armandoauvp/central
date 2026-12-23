import { useState } from "react";
import { NumeroVivo, FOCO } from "@/components/resultados/pecas";
import { cn } from "@/lib/utils";
import { textoDoNumero, type Indicador } from "@/lib/resultados";

type Numero = Partial<Pick<Indicador, "periodo" | "fonte">> & Omit<Indicador, "periodo" | "fonte">;

/** Um número grande por vez; os outros ficam ao lado e trocam de lugar com ele. */
export function Palco({ numeros }: { numeros: Numero[] }) {
  const [escolhido, setEscolhido] = useState(() => Math.max(numeros.findIndex((n) => n.destaque), 0));
  const atual = numeros[escolhido] ?? numeros[0];
  if (!atual) return null;
  return (
    <div className={cn("grid gap-10", numeros.length > 1 && "lg:grid-cols-[1fr_24rem] lg:gap-16")}>
      <div className="min-w-0">
        <p className="font-roboto text-foreground">{atual.rotulo}</p>
        <NumeroVivo
          {...atual}
          className="mt-2 block break-words font-anek text-5xl font-bold leading-[0.95] text-foreground md:text-7xl"
        />
        <div key={escolhido} className="animate-in fade-in duration-500 motion-reduce:animate-none">
          {atual.detalhe && <p className="mt-5 max-w-xl font-roboto text-lg text-foreground">{atual.detalhe}</p>}
          {atual.periodo && (
            <p className="mt-3 font-roboto text-xs text-muted-foreground">
              {atual.periodo}. Fonte: {atual.fonte}
            </p>
          )}
        </div>
      </div>
      {numeros.length > 1 && (
        <ul className="self-start border-b" aria-label="Outros números">
          {numeros.map((n, i) => (
            <li key={`${n.rotulo}-${n.periodo}`} className="border-t">
              <button
                type="button"
                aria-pressed={i === escolhido}
                onClick={() => setEscolhido(i)}
                className={cn(FOCO, "group flex w-full items-baseline justify-between gap-6 py-3 text-left font-roboto text-sm")}
              >
                <span
                  className={cn(
                    "transition-[color,transform] duration-300",
                    i === escolhido ? "translate-x-1 font-medium text-foreground" : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {n.rotulo}
                </span>
                <span className="shrink-0 tabular-nums text-foreground">{textoDoNumero(n)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
