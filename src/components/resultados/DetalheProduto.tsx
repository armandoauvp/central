import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { GraficoSerie } from "@/components/resultados/GraficoSerie";
import { Palco } from "@/components/resultados/Palco";
import { FOCO, FotoPessoa } from "@/components/resultados/pecas";
import { SITUACAO } from "@/components/resultados/situacao";
import { cn } from "@/lib/utils";
import type { Pessoa, Produto } from "@/lib/resultados";

function Pessoas({ titulo, pessoas }: { titulo: string; pessoas: Pessoa[] }) {
  if (pessoas.length === 0) return null;
  return (
    <section>
      <h3 className="mb-5 font-anek text-2xl font-bold text-foreground">{titulo}</h3>
      <ul className="flex flex-wrap gap-x-10 gap-y-6">
        {pessoas.map((p) => (
          <li key={p.nome} className="flex items-center gap-3">
            <FotoPessoa pessoa={p} className="h-14 w-14 shrink-0" />
            <div className="font-roboto text-sm">
              <p className="font-medium text-foreground">{p.nome}</p>
              <p className="text-muted-foreground">{p.periodo ? `${p.papel} (${p.periodo})` : p.papel}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Props {
  produto: Produto;
  proximo: Produto;
  onAbrir: (slug: string | null) => void;
}

export function DetalheProduto({ produto, proximo, onAbrir }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.scrollIntoView?.({ block: "center" });
  }, [produto.slug]);

  return (
    <article className="space-y-16 md:space-y-20">
      <header>
        <button type="button" onClick={() => onAbrir(null)} className={cn(FOCO, "group inline-flex items-center gap-1.5 font-roboto text-sm font-medium text-muted-foreground hover:text-foreground")}>
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Todos os produtos
        </button>
        <h2 ref={titulo} tabIndex={-1} className="mt-6 font-anek text-4xl font-bold leading-none text-foreground outline-none md:text-6xl">
          {produto.nome}
        </h2>
        <p className="mt-4 max-w-2xl font-roboto text-muted-foreground">
          {produto.situacao !== "ativo" && <strong className="font-medium text-foreground">{SITUACAO[produto.situacao]}. </strong>}
          {produto.resumo}
        </p>
      </header>

      <Palco numeros={produto.indicadores} />
      {produto.series?.map((s) => <GraficoSerie key={s.titulo} titulo={s.titulo} formato={s.formato} tipo={s.tipo} fonte={s.fonte} pontos={s.pontos} />)}

      {produto.entregas?.length > 0 && (
        <section>
          <h3 className="mb-3 font-anek text-2xl font-bold text-foreground">Entregas do ano</h3>
          <ul className="max-w-3xl font-roboto text-foreground">
            {produto.entregas.map((e) => (
              <li key={e} className="border-t py-3">{e}</li>
            ))}
          </ul>
        </section>
      )}

      <Pessoas titulo="Quem atua" pessoas={produto.pessoas.filter((p) => p.situacao === "atua")} />
      <Pessoas titulo="Quem já atuou" pessoas={produto.pessoas.filter((p) => p.situacao === "atuou")} />

      <button type="button" onClick={() => onAbrir(proximo.slug)} className={cn(FOCO, "group block w-full border-t pt-6 text-left")}>
        <span className="font-roboto text-sm text-muted-foreground">Próximo produto</span>
        <span className="mt-1 flex items-center gap-3 font-anek text-3xl font-bold text-foreground">
          {proximo.nome}
          <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-2" />
        </span>
      </button>
    </article>
  );
}
