import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Escolha, FOCO, NumeroVivo, TEXTO } from "@/components/resultados/pecas";
import { empacotar } from "@/components/resultados/bolhas";
import { cn } from "@/lib/utils";
import { formatarCurto, textoDoNumero, type Indicador, type Medida, type Produto } from "@/lib/resultados";

const MEDIDAS: { valor: Medida; nome: string }[] = [
  { valor: "vendas", nome: "Vendas" },
  { valor: "leads", nome: "Leads" },
  { valor: "uso", nome: "Pessoas usando" },
];
const FORMAS = [
  { valor: "barras", nome: "Barras" },
  { valor: "bolhas", nome: "Bolhas" },
] as const;
type Forma = (typeof FORMAS)[number]["valor"];

interface Item {
  slug: string;
  nome: string;
  indicador: Indicador;
}
interface VistaProps {
  itens: Item[];
  foco: string;
  onFoco: (slug: string) => void;
}

const acoes = (slug: string, onFoco: (slug: string) => void) => ({
  onMouseEnter: () => onFoco(slug),
  onFocus: () => onFoco(slug),
  onClick: () => onFoco(slug),
});

function Barras({ itens, foco, onFoco }: VistaProps) {
  const maior = itens[0].indicador.valor;
  return (
    <ul className="space-y-1">
      {itens.map(({ slug, nome, indicador }) => (
        <li key={slug}>
          <button type="button" aria-pressed={slug === foco} {...acoes(slug, onFoco)} className={cn(FOCO, "block w-full py-1.5 text-left")}>
            <span className="flex items-baseline justify-between gap-4 font-roboto text-sm">
              <span className={cn("transition-colors", slug === foco ? "font-medium text-foreground" : "text-muted-foreground")}>{nome}</span>
              <span className="tabular-nums text-foreground">{textoDoNumero(indicador)}</span>
            </span>
            <span aria-hidden className="mt-1.5 block h-2.5">
              <span
                className={cn(
                  "block h-full min-w-[2px] rounded-r transition-[width,background-color] duration-700 ease-apple motion-reduce:transition-none",
                  slug === foco ? "bg-[hsl(var(--chart-1))]" : "bg-[hsl(var(--chart-1)/0.4)]",
                )}
                style={{ width: `${(indicador.valor / maior) * 100}%` }}
              />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const ALTURA_BOLHAS = 440;

function Bolhas({ itens, foco, onFoco }: VistaProps) {
  const area = useRef<HTMLUListElement>(null);
  const [largura, setLargura] = useState(0);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const medir = () => setLargura(el.clientWidth);
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const circulos = useMemo(
    () => empacotar(itens.map((i) => i.indicador.valor), largura, ALTURA_BOLHAS),
    [itens, largura],
  );

  return (
    <ul ref={area} className="relative" style={{ height: ALTURA_BOLHAS }}>
      {largura > 0 &&
        itens.map(({ slug, nome, indicador }, i) => {
          const { x, y, r } = circulos[i];
          return (
            <li key={slug}>
              <button
                type="button"
                aria-pressed={slug === foco}
                aria-label={`${nome}: ${textoDoNumero(indicador)}`}
                {...acoes(slug, onFoco)}
                className={cn(
                  "absolute flex flex-col items-center justify-center overflow-hidden rounded-full text-center transition-all duration-700 ease-apple motion-reduce:transition-none",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  slug === foco ? "bg-[hsl(var(--chart-1))] text-background" : "bg-[hsl(var(--chart-1)/0.2)] text-foreground",
                )}
                style={{ left: x - r + 1, top: y - r + 1, width: r * 2 - 2, height: r * 2 - 2 }}
              >
                {r > 44 && (
                  <>
                    <span className="px-2 font-roboto text-xs leading-tight">{nome}</span>
                    <span className="font-anek font-bold leading-tight" style={{ fontSize: Math.min(r / 3.2, 40) }}>
                      {formatarCurto(indicador.valor, indicador.formato)}
                    </span>
                  </>
                )}
              </button>
            </li>
          );
        })}
    </ul>
  );
}

export function Comparador({ produtos, onAbrir }: { produtos: Produto[]; onAbrir: (slug: string) => void }) {
  const [medida, setMedida] = useState<Medida>("vendas");
  const [forma, setForma] = useState<Forma>("barras");
  const [fora, setFora] = useState<string[]>([]);
  const [foco, setFoco] = useState<string | null>(null);

  const porMedida = useMemo(() => {
    const mapa = new Map<Medida, Item[]>();
    for (const p of produtos) {
      for (const indicador of p.indicadores) {
        if (!indicador.comparar) continue;
        mapa.set(indicador.comparar, [...(mapa.get(indicador.comparar) ?? []), { slug: p.slug, nome: p.nome, indicador }]);
      }
    }
    for (const lista of mapa.values()) lista.sort((a, b) => b.indicador.valor - a.indicador.valor);
    return mapa;
  }, [produtos]);

  const medidas = MEDIDAS.filter((m) => (porMedida.get(m.valor)?.length ?? 0) > 1);
  const ativa = medidas.some((m) => m.valor === medida) ? medida : medidas[0]?.valor;
  const todos = useMemo(() => porMedida.get(ativa) ?? [], [porMedida, ativa]);
  const itens = useMemo(() => todos.filter((i) => !fora.includes(i.slug)), [todos, fora]);
  if (!ativa) return null;

  const atual = itens.find((i) => i.slug === foco) ?? itens[0];
  const retirados = todos.filter((i) => fora.includes(i.slug));
  const Vista = forma === "barras" ? Barras : Bolhas;

  return (
    <section aria-label="Comparação entre produtos">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <Escolha<Medida> rotulo="O que comparar" grande opcoes={medidas} valor={ativa} onChange={setMedida} />
        <Escolha<Forma> rotulo="Forma de ver" opcoes={FORMAS} valor={forma} onChange={setForma} />
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-16">
        <div className="lg:order-2">
          <div className="lg:sticky lg:top-24">
            <p className="font-roboto text-sm text-muted-foreground">{atual.nome}</p>
            <NumeroVivo {...atual.indicador} className="mt-1 block font-anek text-4xl font-bold leading-none text-foreground md:text-5xl" />
            <p className="mt-3 font-roboto text-foreground">{atual.indicador.rotulo}</p>
            {atual.indicador.detalhe && <p className={`mt-1 ${TEXTO}`}>{atual.indicador.detalhe}</p>}
            <p className="mt-3 font-roboto text-xs text-muted-foreground">
              {atual.indicador.periodo}. Fonte: {atual.indicador.fonte}
            </p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 font-roboto text-sm font-medium">
              <button type="button" onClick={() => onAbrir(atual.slug)} className={cn(FOCO, "group inline-flex items-center gap-1.5 text-foreground")}>
                Abrir {atual.nome}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
              {itens.length > 2 && (
                <button type="button" onClick={() => setFora([...fora, atual.slug])} className={cn(FOCO, "text-muted-foreground hover:text-foreground")}>
                  Tirar da comparação
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <Vista itens={itens} foco={atual.slug} onFoco={setFoco} />
          {retirados.length > 0 && (
            <p className={`mt-6 flex flex-wrap gap-x-4 gap-y-2 ${TEXTO}`}>
              Fora da comparação:
              {retirados.map((i) => (
                <button
                  key={i.slug}
                  type="button"
                  onClick={() => setFora(fora.filter((s) => s !== i.slug))}
                  className={cn(FOCO, "text-foreground underline underline-offset-4")}
                >
                  Voltar com {i.nome}
                </button>
              ))}
            </p>
          )}
          <p className="mt-6 font-roboto text-xs text-muted-foreground">
            Os períodos variam entre os produtos. Não some os valores: a mesma venda pode aparecer em mais de um.
          </p>
        </div>
      </div>
    </section>
  );
}
