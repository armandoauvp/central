import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GraficoSerie } from "@/components/resultados/GraficoSerie";
import { Palco } from "@/components/resultados/Palco";
import { Aviso, Carregando, TEXTO } from "@/components/resultados/pecas";
import { lerDashboards, type Dashboard, type Leitura } from "@/lib/resultados";

const quando = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

function Bloco({ dashboard, onTentar }: { dashboard: Dashboard; onTentar: () => void }) {
  const { nome, descricao, endereco, estado, resumo } = dashboard;
  return (
    <section aria-label={nome} className="space-y-10 border-t pt-8 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-anek text-3xl font-bold text-foreground">{nome}</h2>
          <p className={TEXTO}>
            {descricao}
            {resumo && ` Atualizado em ${quando(resumo.atualizadoEm)}.`}
          </p>
        </div>
        {endereco && (
          <Button asChild variant="outline" size="sm">
            <a href={endereco} target="_blank" rel="noopener noreferrer">
              Abrir dashboard completo
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </Button>
        )}
      </div>
      {estado === "nao-ligado" && (
        <p className="font-roboto text-foreground">Este dashboard ainda não foi ligado à Central.</p>
      )}
      {estado === "indisponivel" && (
        <div role="alert" className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <p className="font-roboto text-foreground">O dashboard não respondeu agora.</p>
          <Button size="sm" variant="outline" onClick={onTentar}>
            Tentar de novo
          </Button>
        </div>
      )}
      {resumo && (
        <>
          <Palco numeros={resumo.indicadores} />
          {resumo.series
            ?.filter((s) => s.pontos.length > 0)
            .map((s) => <GraficoSerie key={s.titulo} titulo={s.titulo} formato={s.formato} pontos={s.pontos} />)}
        </>
      )}
    </section>
  );
}

export function DashboardsEscola({ onSessaoEncerrada }: { onSessaoEncerrada: () => void }) {
  const [leitura, setLeitura] = useState<Leitura<Dashboard[]> | null>(null);

  const carregar = useCallback(async () => {
    setLeitura(null);
    const lida = await lerDashboards();
    if (lida.estado === "sem-sessao") onSessaoEncerrada();
    else setLeitura(lida);
  }, [onSessaoEncerrada]);

  useEffect(() => void carregar(), [carregar]);

  if (!leitura) return <Carregando>Consultando os dashboards…</Carregando>;
  if (leitura.estado !== "ok") {
    return (
      <Aviso titulo="Não foi possível consultar os dashboards">
        <Button onClick={carregar}>Tentar de novo</Button>
      </Aviso>
    );
  }
  return (
    <div className="space-y-20">
      {leitura.dados.map((d) => (
        <Bloco key={d.id} dashboard={d} onTentar={carregar} />
      ))}
    </div>
  );
}
