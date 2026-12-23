import { useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Barras, FotoPessoa, TEXTO } from "@/components/resultados/pecas";
import { textoDoNumero, type Pessoa, type Produto } from "@/lib/resultados";

const SITUACAO: Record<Produto["situacao"], string> = {
  ativo: "Ativo",
  "em-construcao": "Em construção",
  encerrado: "Encerrado",
};

function Situacao({ situacao }: { situacao: Produto["situacao"] }) {
  // "Ativo" é o normal: só o que foge dele ganha selo.
  return situacao === "ativo" ? null : <Badge variant="outline">{SITUACAO[situacao]}</Badge>;
}

function CardProduto({ produto, onAbrir }: { produto: Produto; onAbrir: () => void }) {
  const principal = produto.indicadores.find((i) => i.destaque) ?? produto.indicadores[0];
  const visiveis = produto.pessoas.slice(0, 5);
  const resto = produto.pessoas.length - visiveis.length;
  return (
    <button
      type="button"
      onClick={onAbrir}
      className="flex h-full w-full flex-col rounded-xl border bg-card p-5 text-left transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span className="flex w-full items-start justify-between gap-3">
        <span className="font-anek text-lg font-bold leading-tight text-foreground">{produto.nome}</span>
        <Situacao situacao={produto.situacao} />
      </span>
      <span className="my-5 block grow">
        {principal ? (
          <>
            <span className="block font-anek text-2xl font-bold leading-tight text-foreground">{textoDoNumero(principal)}</span>
            <span className={`mt-1 block ${TEXTO}`}>{principal.rotulo}</span>
          </>
        ) : (
          <span className={TEXTO}>Sem número publicado.</span>
        )}
      </span>
      {visiveis.length > 0 && (
        <span className="flex items-center" title={produto.pessoas.map((p) => p.nome).join(", ")}>
          <span className="sr-only">Pessoas: {produto.pessoas.map((p) => p.nome).join(", ")}</span>
          {visiveis.map((p) => (
            <span key={p.nome} className="-mr-2 rounded-full bg-card p-0.5">
              <FotoPessoa pessoa={p} className="h-8 w-8" />
            </span>
          ))}
          {resto > 0 && <span className="ml-4 text-xs font-roboto text-muted-foreground">+{resto}</span>}
        </span>
      )}
    </button>
  );
}

function ListaPessoas({ titulo, pessoas }: { titulo: string; pessoas: Pessoa[] }) {
  if (pessoas.length === 0) return null;
  return (
    <div>
      <h4 className="mb-3 text-sm font-roboto font-bold text-foreground">{titulo}</h4>
      <ul className="space-y-3">
        {pessoas.map((p) => (
          <li key={p.nome} className="flex items-center gap-3">
            <FotoPessoa pessoa={p} className="h-10 w-10 shrink-0" />
            <div className="min-w-0 font-roboto">
              <p className="text-sm font-medium text-foreground">{p.nome}</p>
              <p className="text-xs text-muted-foreground">{p.periodo ? `${p.papel} (${p.periodo})` : p.papel}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DetalheProduto({ produto, onVoltar }: { produto: Produto; onVoltar: () => void }) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    titulo.current?.focus({ preventScroll: true });
    titulo.current?.scrollIntoView?.({ block: "center" });
  }, [produto.slug]);

  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <Button variant="ghost" size="sm" onClick={onVoltar} className="-ml-3">
          <ArrowLeft className="h-4 w-4" />
          Todos os produtos
        </Button>
        <div className="flex flex-wrap items-center gap-3">
          <h2 ref={titulo} tabIndex={-1} className="font-anek text-3xl font-bold text-foreground outline-none">
            {produto.nome}
          </h2>
          <Situacao situacao={produto.situacao} />
        </div>
        <p className="max-w-3xl font-roboto text-muted-foreground">{produto.resumo}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0 space-y-6">
          {produto.indicadores.length > 0 && (
            <dl className="grid gap-4 sm:grid-cols-2">
              {produto.indicadores.map((i) => (
                <div key={`${i.rotulo}-${i.periodo}`} className="flex flex-col rounded-xl border bg-card p-5">
                  <dt className="text-sm font-roboto text-muted-foreground">{i.rotulo}</dt>
                  <dd className="mt-1 font-anek text-2xl font-bold text-foreground">{textoDoNumero(i)}</dd>
                  {i.detalhe && <dd className="mt-1 text-sm font-roboto text-foreground">{i.detalhe}</dd>}
                  <dd className="mt-auto pt-3 text-xs font-roboto text-muted-foreground">
                    {i.periodo}. Fonte: {i.fonte}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {produto.series?.map((s) => (
            <Barras key={s.titulo} titulo={s.titulo} formato={s.formato} fonte={s.fonte} pontos={s.pontos} />
          ))}
          {produto.entregas?.length > 0 && (
            <div>
              <h3 className="mb-3 font-anek text-lg font-bold text-foreground">Entregas do ano</h3>
              <ul className="list-disc space-y-2 pl-5 font-roboto text-sm text-muted-foreground">
                {produto.entregas.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <aside className="h-fit space-y-6 rounded-xl border bg-card p-5" aria-label="Pessoas">
          <ListaPessoas titulo="Quem atua" pessoas={produto.pessoas.filter((p) => p.situacao === "atua")} />
          <ListaPessoas titulo="Quem já atuou" pessoas={produto.pessoas.filter((p) => p.situacao === "atuou")} />
          {produto.pessoas.length === 0 && <p className={TEXTO}>Nenhuma pessoa registrada.</p>}
        </aside>
      </div>
    </article>
  );
}

interface Props {
  produtos: Produto[];
  aberto: string | null;
  onAbrir: (slug: string | null) => void;
}

export function ProdutosResultados({ produtos, aberto, onAbrir }: Props) {
  const atual = produtos.find((p) => p.slug === aberto);
  if (atual) return <DetalheProduto produto={atual} onVoltar={() => onAbrir(null)} />;

  const grupos = [...new Set(produtos.map((p) => p.grupo))];
  return (
    <div className="space-y-10">
      {grupos.map((grupo) => (
        <section key={grupo} aria-label={grupo}>
          <h2 className="mb-4 font-anek text-xl font-bold text-foreground">{grupo}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {produtos
              .filter((p) => p.grupo === grupo)
              .map((p) => (
                <li key={p.slug}>
                  <CardProduto produto={p} onAbrir={() => onAbrir(p.slug)} />
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p className={TEXTO}>Não some os valores entre produtos: a mesma venda pode aparecer em mais de um.</p>
    </div>
  );
}
