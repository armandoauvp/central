import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardsEscola } from "@/components/resultados/DashboardsEscola";
import { Aviso, Carregando, TEXTO } from "@/components/resultados/pecas";
import { ProdutosResultados } from "@/components/resultados/ProdutosResultados";
import { lerResultados, type Leitura, type Resultados } from "@/lib/resultados";

const dataBR = (iso: string) => iso.split("-").reverse().join("/");

function Produtos({ leitura, onTentar }: { leitura: Leitura<Resultados> | null; onTentar: () => void }) {
  const [parametros, setParametros] = useSearchParams();
  if (!leitura) return <Carregando>Carregando os resultados…</Carregando>;
  if (leitura.estado === "ok") {
    const { ano, atualizadoEm, produtos } = leitura.dados;
    return (
      <div className="space-y-6">
        <p className={TEXTO}>
          Resultados de {ano}. Atualizado em {dataBR(atualizadoEm)}.
        </p>
        <ProdutosResultados
          produtos={produtos}
          aberto={parametros.get("produto")}
          onAbrir={(slug) => setParametros(slug ? { produto: slug } : {})}
        />
      </div>
    );
  }
  if (leitura.estado === "sem-dados") {
    return (
      <Aviso titulo="Nenhum resultado publicado ainda">
        <p className={TEXTO}>Falta enviar o arquivo resultados.json para o armazenamento privado da Vercel.</p>
      </Aviso>
    );
  }
  if (leitura.estado === "invalido") {
    return (
      <Aviso titulo="O arquivo de resultados tem um erro">
        <p className={TEXTO}>Corrija os pontos abaixo e envie o resultados.json de novo.</p>
        <ul className="list-disc space-y-1 pl-5 text-left text-sm text-foreground">
          {leitura.problemas.map((p) => (
            <li key={p} className="break-words">{p}</li>
          ))}
        </ul>
      </Aviso>
    );
  }
  return (
    <Aviso titulo="Não foi possível carregar os resultados">
      <Button onClick={onTentar}>Tentar de novo</Button>
    </Aviso>
  );
}

/** Conteúdo da área, montado só com a sessão aberta. */
export function PainelResultados({ onSessaoEncerrada }: { onSessaoEncerrada: () => void }) {
  const [leitura, setLeitura] = useState<Leitura<Resultados> | null>(null);

  const carregar = useCallback(async () => {
    setLeitura(null);
    const lida = await lerResultados();
    if (lida.estado === "sem-sessao") onSessaoEncerrada();
    else setLeitura(lida);
  }, [onSessaoEncerrada]);

  useEffect(() => void carregar(), [carregar]);

  return (
    <Tabs defaultValue="produtos">
      <TabsList className="mb-6">
        <TabsTrigger value="produtos">Por produto</TabsTrigger>
        <TabsTrigger value="dashboards">Dashboards da Escola</TabsTrigger>
      </TabsList>
      <TabsContent value="produtos">
        <Produtos leitura={leitura} onTentar={carregar} />
      </TabsContent>
      <TabsContent value="dashboards">
        <DashboardsEscola onSessaoEncerrada={onSessaoEncerrada} />
      </TabsContent>
    </Tabs>
  );
}
