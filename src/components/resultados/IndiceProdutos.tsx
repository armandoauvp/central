import { FOCO, FotoPessoa } from "@/components/resultados/pecas";
import { SITUACAO } from "@/components/resultados/situacao";
import { cn } from "@/lib/utils";
import { textoDoNumero, type Produto } from "@/lib/resultados";

/** Lista de todos os produtos, em linhas. */
export function IndiceProdutos({ produtos, onAbrir }: { produtos: Produto[]; onAbrir: (slug: string) => void }) {
  const grupos = [...new Set(produtos.map((p) => p.grupo))];
  return (
    <div className="space-y-12">
      {grupos.map((grupo) => (
        <section key={grupo} aria-label={grupo} className="grid gap-4 lg:grid-cols-[14rem_1fr] lg:gap-10">
          <h3 className="pt-5 font-roboto text-sm font-medium text-muted-foreground">{grupo}</h3>
          <ul className="border-b">
            {produtos
              .filter((p) => p.grupo === grupo)
              .map((p) => {
                const principal = p.indicadores.find((i) => i.destaque) ?? p.indicadores[0];
                return (
                  <li key={p.slug} className="border-t">
                    <button
                      type="button"
                      onClick={() => onAbrir(p.slug)}
                      className={cn(FOCO, "group grid w-full items-center gap-x-6 gap-y-2 py-4 text-left sm:grid-cols-[1fr_auto_9rem]")}
                    >
                      <span className="transition-transform duration-300 ease-apple group-hover:translate-x-2 motion-reduce:transition-none">
                        <span className="font-anek text-2xl font-bold leading-tight text-foreground">{p.nome}</span>
                        {p.situacao !== "ativo" && (
                          <span className="ml-3 font-roboto text-sm text-muted-foreground">{SITUACAO[p.situacao]}</span>
                        )}
                      </span>
                      <span className="font-roboto sm:text-right">
                        {principal && (
                          <>
                            <span className="block tabular-nums text-foreground">{textoDoNumero(principal)}</span>
                            <span className="block text-xs text-muted-foreground">{principal.rotulo}</span>
                          </>
                        )}
                      </span>
                      <span className="hidden justify-end sm:flex">
                        <span className="sr-only">Pessoas: {p.pessoas.map((x) => x.nome).join(", ")}</span>
                        {p.pessoas.slice(0, 5).map((x) => (
                          <FotoPessoa key={x.nome} pessoa={x} className="-ml-2 h-8 w-8 ring-2 ring-background" />
                        ))}
                      </span>
                    </button>
                  </li>
                );
              })}
          </ul>
        </section>
      ))}
    </div>
  );
}
