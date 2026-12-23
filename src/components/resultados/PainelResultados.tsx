import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Comparador } from "@/components/resultados/Comparador";
import { DashboardsEscola } from "@/components/resultados/DashboardsEscola";
import { DetalheProduto } from "@/components/resultados/DetalheProduto";
import { IndiceProdutos } from "@/components/resultados/IndiceProdutos";
import { MesAMes } from "@/components/resultados/MesAMes";
import { Aviso, Carregando, TEXTO } from "@/components/resultados/pecas";
import { PessoasResultados } from "@/components/resultados/PessoasResultados";
import { TodosOsNumeros } from "@/components/resultados/TodosOsNumeros";
import { lerResultados, type Leitura, type Resultados } from "@/lib/resultados";

const VISTAS = [
  { id: "panorama", nome: "Panorama" },
  { id: "meses", nome: "Mês a mês" },
  { id: "pessoas", nome: "Pessoas" },
  { id: "numeros", nome: "Todos os números" },
  { id: "dashboards", nome: "CSAT e NPS" },
];

const dataBR = (iso: string) => iso.split("-").reverse().join("/");

/** O que mostrar enquanto o arquivo de resultados não está disponível. */
function SemResultados({ leitura, onTentar }: { leitura: Leitura<Resultados> | null; onTentar: () => void }) {
  if (!leitura) return <Carregando>Carregando os resultados…</Carregando>;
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
  const [parametros, setParametros] = useSearchParams();

  const carregar = useCallback(async () => {
    setLeitura(null);
    const lida = await lerResultados();
    if (lida.estado === "sem-sessao") onSessaoEncerrada();
    else setLeitura(lida);
  }, [onSessaoEncerrada]);

  useEffect(() => void carregar(), [carregar]);

  const mudar = (nome: "vista" | "produto", valor: string | null) =>
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);
      if (valor) novos.set(nome, valor);
      else novos.delete(nome);
      return novos;
    });
  const abrir = (slug: string | null) => mudar("produto", slug);

  const dados = leitura?.estado === "ok" ? leitura.dados : null;
  const produtos = dados?.produtos ?? [];
  const aberto = produtos.findIndex((p) => p.slug === parametros.get("produto"));
  if (aberto >= 0) {
    return (
      <DetalheProduto
        key={produtos[aberto].slug}
        produto={produtos[aberto]}
        proximo={produtos[(aberto + 1) % produtos.length]}
        onAbrir={abrir}
      />
    );
  }

  const pedida = parametros.get("vista");
  const vista = VISTAS.some((v) => v.id === pedida) ? pedida : "panorama";
  const conteudo: Record<string, () => React.ReactNode> = {
    panorama: () => (
      <div className="space-y-20">
        <Comparador produtos={produtos} onAbrir={abrir} />
        <section>
          <h2 className="mb-6 font-anek text-2xl font-bold text-foreground md:text-3xl">Todos os produtos</h2>
          <IndiceProdutos produtos={produtos} onAbrir={abrir} />
        </section>
      </div>
    ),
    meses: () => <MesAMes produtos={produtos} />,
    pessoas: () => <PessoasResultados produtos={produtos} onAbrir={abrir} />,
    numeros: () => <TodosOsNumeros produtos={produtos} />,
  };

  return (
    <Tabs value={vista} onValueChange={(v) => mudar("vista", v)}>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 border-b">
        <TabsList className="h-auto flex-wrap justify-start gap-x-6 rounded-none bg-transparent p-0">
          {VISTAS.map((v) => (
            <TabsTrigger
              key={v.id}
              value={v.id}
              className="-mb-px rounded-none border-b-2 border-transparent px-0 pb-3 pt-1 hover:text-foreground data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              {v.nome}
            </TabsTrigger>
          ))}
        </TabsList>
        {dados && (
          <p className="pb-3 font-roboto text-xs text-muted-foreground">
            {dados.ano}, atualizado em {dataBR(dados.atualizadoEm)}
          </p>
        )}
      </div>
      {VISTAS.map((v) => (
        <TabsContent key={v.id} value={v.id} className="mt-0">
          {v.id === "dashboards" ? (
            <DashboardsEscola onSessaoEncerrada={onSessaoEncerrada} />
          ) : dados ? (
            conteudo[v.id]()
          ) : (
            <SemResultados leitura={leitura} onTentar={carregar} />
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
