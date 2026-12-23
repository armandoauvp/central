import { useState } from "react";
import { GraficoSerie } from "@/components/resultados/GraficoSerie";
import { Escolha, TEXTO } from "@/components/resultados/pecas";
import type { Produto } from "@/lib/resultados";

export function MesAMes({ produtos }: { produtos: Produto[] }) {
  const series = produtos.flatMap((p) =>
    (p.series ?? []).filter((s) => s.tipo === "mensal").map((s) => ({ ...s, valor: `${p.slug}/${s.titulo}`, nome: p.nome })),
  );
  const [escolhida, setEscolhida] = useState(series[0]?.valor ?? "");
  const serie = series.find((s) => s.valor === escolhida) ?? series[0];
  if (!serie) return <p className={TEXTO}>Nenhum produto tem números mês a mês ainda.</p>;
  return (
    <div className="space-y-12">
      <Escolha rotulo="Produto" grande opcoes={series} valor={serie.valor} onChange={setEscolhida} />
      <GraficoSerie key={serie.valor} titulo={serie.titulo} formato={serie.formato} tipo={serie.tipo} fonte={serie.fonte} pontos={serie.pontos} />
    </div>
  );
}
