import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, ChartNoAxesCombined, LogOut } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { PageHero } from "@/components/PageHero";
import { VoltarParaCentral } from "@/components/VoltarParaCentral";
import { EntradaResultados } from "@/components/resultados/EntradaResultados";
import { PainelResultados } from "@/components/resultados/PainelResultados";
import { Aviso, Carregando, TEXTO } from "@/components/resultados/pecas";
import { Button } from "@/components/ui/button";
import { consultarSessao, sair, semServidor, URL_RESULTADOS_VERCEL, type EstadoSessao } from "@/lib/resultados";

/**
 * Área restrita de resultados. O repositório e o bundle são públicos: aqui só
 * entra a casca. Número, texto de relatório e nome de quem atuou em cada
 * produto vêm de api/resultados/*, depois de conferida a sessão.
 */

export default function ResultadosPage() {
  const estatico = semServidor();
  const [estado, setEstado] = useState<EstadoSessao | "carregando">("carregando");
  const [erroAoSair, setErroAoSair] = useState(false);

  const verificar = useCallback(async () => {
    setEstado("carregando");
    setEstado(await consultarSessao());
  }, []);

  useEffect(() => {
    if (!estatico) void verificar();
  }, [estatico, verificar]);

  const fechar = useCallback(() => setEstado("fechada"), []);

  const encerrar = async () => {
    const saiu = await sair();
    setErroAoSair(!saiu);
    if (saiu) fechar();
  };

  let conteudo: React.ReactNode;
  if (estatico) {
    conteudo = (
      <Aviso titulo="Esta área abre em outro endereço">
        <p className={TEXTO}>Os resultados ficam protegidos por senha na versão da Central publicada na Vercel.</p>
        <Button asChild>
          <a href={URL_RESULTADOS_VERCEL}>
            Abrir resultados
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </Button>
      </Aviso>
    );
  } else if (estado === "carregando") {
    conteudo = <Carregando>Conferindo seu acesso…</Carregando>;
  } else if (estado === "fechada") {
    conteudo = <EntradaResultados onEntrar={() => setEstado("aberta")} />;
  } else if (estado === "aberta") {
    conteudo = (
      <>
        {erroAoSair && (
          <p role="alert" className="mb-4 text-sm text-destructive">
            Não foi possível sair agora. Tente de novo.
          </p>
        )}
        <PainelResultados onSessaoEncerrada={fechar} />
      </>
    );
  } else if (estado === "nao-configurada") {
    conteudo = (
      <Aviso titulo="Área ainda fechada">
        <p className={TEXTO}>Falta cadastrar a senha de acesso no projeto da Central na Vercel.</p>
      </Aviso>
    );
  } else {
    conteudo = (
      <Aviso titulo="Não foi possível conferir seu acesso">
        <p className={TEXTO}>Verifique sua conexão e tente de novo.</p>
        <Button onClick={verificar}>Tentar de novo</Button>
      </Aviso>
    );
  }

  return (
    <PageShell
      footer="Resultados — Time de Produto AUVP"
      mainClassName="py-8 md:py-12"
      // O Clarity grava a tela: nesta página ele só vê o conteúdo mascarado.
      rootProps={{ "data-clarity-mask": "true" } as React.HTMLAttributes<HTMLDivElement>}
      hero={
        <PageHero
          icon={ChartNoAxesCombined}
          title="Resultados"
          description="Resultados mensais e anuais por produto e dashboards da Escola. Acesso restrito a quem tem a senha."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              {!estatico && estado === "aberta" && (
                <Button variant="outline" size="sm" onClick={encerrar}>
                  <LogOut className="h-4 w-4" />
                  Sair
                </Button>
              )}
              <VoltarParaCentral />
            </div>
          }
        />
      }
    >
      {conteudo}
    </PageShell>
  );
}
