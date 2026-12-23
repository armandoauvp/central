import { useCallback, useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Aviso, Barras, Carregando, TEXTO } from "@/components/resultados/pecas";
import { formatar, lerDashboards, type Dashboard, type Leitura } from "@/lib/resultados";

const quando = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

function Bloco({ dashboard, onTentar }: { dashboard: Dashboard; onTentar: () => void }) {
  const { nome, descricao, endereco, estado, resumo } = dashboard;
  return (
    <section aria-label={nome} className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-anek text-xl font-bold text-foreground">{nome}</h2>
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
        <p className={`rounded-xl border border-dashed p-6 ${TEXTO}`}>Este dashboard ainda não foi ligado à Central.</p>
      )}
      {estado === "indisponivel" && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-6">
          <p className={TEXTO}>O dashboard não respondeu agora.</p>
          <Button size="sm" variant="outline" onClick={onTentar}>
            Tentar de novo
          </Button>
        </div>
      )}
      {resumo && (
        <>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {resumo.indicadores.map((i) => (
              <div key={i.rotulo} className="rounded-xl border bg-card p-5">
                <dt className={TEXTO}>{i.rotulo}</dt>
                <dd className="mt-1 font-anek text-2xl font-bold text-foreground">{formatar(i.valor, i.formato)}</dd>
                {i.detalhe && <dd className="mt-1 text-xs font-roboto text-muted-foreground">{i.detalhe}</dd>}
              </div>
            ))}
          </dl>
          <div className="grid gap-4 lg:grid-cols-2">
            {resumo.series?.map((s) => <Barras key={s.titulo} titulo={s.titulo} formato={s.formato} pontos={s.pontos} />)}
          </div>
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
    <div className="space-y-12">
      {leitura.dados.map((d) => (
        <Bloco key={d.id} dashboard={d} onTentar={carregar} />
      ))}
    </div>
  );
}
