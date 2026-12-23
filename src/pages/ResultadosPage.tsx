import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, ChartNoAxesCombined, LogOut } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { PageHero } from "@/components/PageHero";
import { VoltarParaCentral } from "@/components/VoltarParaCentral";
import { EntradaResultados } from "@/components/resultados/EntradaResultados";
import { Button } from "@/components/ui/button";
import { consultarSessao, sair, semServidor, URL_RESULTADOS_VERCEL, type EstadoSessao } from "@/lib/resultados";

/**
 * Área restrita de resultados. O repositório e o bundle são públicos: aqui só
 * entra a casca. Número, texto de relatório e nome de quem atuou em cada
 * produto vêm de api/resultados/*, depois de conferida a sessão.
 */

function Aviso({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl border bg-card p-6 text-center">
      <h2 className="font-anek text-xl font-bold text-foreground">{titulo}</h2>
      {children}
    </div>
  );
}

const texto = "text-sm font-roboto text-muted-foreground";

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

  const encerrar = async () => {
    const saiu = await sair();
    setErroAoSair(!saiu);
    if (saiu) setEstado("fechada");
  };

  let conteudo: React.ReactNode;
  if (estatico) {
    conteudo = (
      <Aviso titulo="Esta área abre em outro endereço">
        <p className={texto}>Os resultados ficam protegidos por senha na versão da Central publicada na Vercel.</p>
        <Button asChild>
          <a href={URL_RESULTADOS_VERCEL}>
            Abrir resultados
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </Button>
      </Aviso>
    );
  } else if (estado === "carregando") {
    conteudo = (
      <p role="status" className={`${texto} text-center`}>
        Conferindo seu acesso…
      </p>
    );
  } else if (estado === "fechada") {
    conteudo = <EntradaResultados onEntrar={() => setEstado("aberta")} />;
  } else if (estado === "aberta") {
    conteudo = (
      <Aviso titulo="Nenhum resultado publicado ainda">
        <p className={texto}>Os resultados por produto e os dashboards da Escola vão aparecer aqui.</p>
        {erroAoSair && (
          <p role="alert" className="text-sm text-destructive">
            Não foi possível sair agora. Tente de novo.
          </p>
        )}
      </Aviso>
    );
  } else if (estado === "nao-configurada") {
    conteudo = (
      <Aviso titulo="Área ainda fechada">
        <p className={texto}>Falta cadastrar a senha de acesso no projeto da Central na Vercel.</p>
      </Aviso>
    );
  } else {
    conteudo = (
      <Aviso titulo="Não foi possível conferir seu acesso">
        <p className={texto}>Verifique sua conexão e tente de novo.</p>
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
