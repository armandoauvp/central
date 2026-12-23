import { useDeferredValue, useMemo, useState } from "react";
import { ArrowUpRight, Bot, CircleAlert, CircleCheck, ClipboardCheck, FileText, Hammer, Layers, Search, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { BotaoCopiar, PainelPrompt } from "@/components/design-system/PainelPrompt";
import { useBrand } from "@/contexts/BrandContext";
import { useSystemView } from "@/contexts/ViewContext";
import { categoryLabels, sections } from "@/data/designSystemSections";
import { useCatalogoAIFood } from "@/hooks/use-catalogo-ai-food";
import { NOME_MARCA } from "@/lib/ai-food/adaptar-codigo";
import { conferir, pedidoDeCorrecao } from "@/lib/ai-food/conferidor";
import { promptProjeto, secoesDaMarca } from "@/lib/ai-food/gerador";
import { TIPOS, TIPOS_POR_MARCA } from "@/lib/ai-food/regras";
import type { ComponenteCatalogo, Formato, Marca, TemaPrompt, TipoProjeto } from "@/lib/ai-food/tipos";
import { cn, publicUrl } from "@/lib/utils";

/** Ponto de partida de cada tipo de projeto; a pessoa ajusta à vontade. */
const SUGESTAO: Record<TipoProjeto, string[]> = {
  institucional: ["marca", "buttons", "cards-containers", "faq"],
  ferramentas: ["buttons", "form-inputs", "statistic", "tooltips"],
  plataforma: ["buttons", "plat-player", "plat-playlist", "progress-geist"],
};

const MARCAS = (["capital", "escola"] as const).map((id) => ({ id, rotulo: NOME_MARCA[id] }));
const TEMAS: { id: TemaPrompt; rotulo: string }[] = [
  { id: "claro", rotulo: "Claro" },
  { id: "escuro", rotulo: "Escuro" },
  { id: "ambos", rotulo: "Os dois" },
];
const FORMATOS: { id: Formato; rotulo: string }[] = [
  { id: "html", rotulo: "HTML" },
  { id: "react", rotulo: "React" },
];

function Escolha<T extends string>({ rotulo, opcoes, valor, onChange }: { rotulo: string; opcoes: { id: T; rotulo: string }[]; valor: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-medium font-roboto">{rotulo}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((o) => (
          <label
            key={o.id}
            className={cn(
              "inline-flex min-h-10 cursor-pointer items-center rounded-lg border px-4 text-sm font-roboto transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
              valor === o.id ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted",
            )}
          >
            <input type="radio" name={`ai-food-${rotulo}`} className="sr-only" checked={valor === o.id} onChange={() => onChange(o.id)} />
            {o.rotulo}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function EscolhaDeMarca() {
  const { brand, setBrand } = useBrand();
  return <Escolha rotulo="Marca" opcoes={MARCAS} valor={brand} onChange={setBrand} />;
}

// ─── Montador ───────────────────────────────────────────────────────────────

function Montador({ catalogo }: { catalogo: ComponenteCatalogo[] }) {
  const { brand } = useBrand();
  const { view, setView } = useSystemView();
  const [tema, setTema] = useState<TemaPrompt>("ambos");
  const [formato, setFormato] = useState<Formato>("html");
  const [comCodigo, setComCodigo] = useState(true);
  const [pedido, setPedido] = useState("");
  const [busca, setBusca] = useState("");
  // null = ainda na sugestão, que acompanha o tipo de projeto
  const [marcados, setMarcados] = useState<string[] | null>(null);

  const disponiveis = useMemo(() => secoesDaMarca(catalogo, brand), [catalogo, brand]);
  const escolhidos = (marcados ?? SUGESTAO[view]).filter((id) => disponiveis.includes(id));
  const alternar = (id: string) => setMarcados(escolhidos.includes(id) ? escolhidos.filter((x) => x !== id) : [...escolhidos, id]);

  const termo = busca.trim().toLowerCase();
  const grupos = useMemo(() => {
    const visiveis = sections.filter((s) => disponiveis.includes(s.id) && (!termo || `${s.label} ${s.keywords ?? ""}`.toLowerCase().includes(termo)));
    return [...new Set(visiveis.map((s) => s.category))].map((c) => ({ id: c, itens: visiveis.filter((s) => s.category === c) }));
  }, [disponiveis, termo]);

  const pedidoAdiado = useDeferredValue(pedido);
  const chave = escolhidos.join(",");
  const texto = useMemo(
    () => promptProjeto({ marca: brand, tema, tipo: view, formato, comCodigo, pedido: pedidoAdiado, componentes: catalogo.filter((c) => chave.split(",").includes(c.secao)) }),
    [brand, tema, view, formato, comCodigo, pedidoAdiado, catalogo, chave],
  );

  return (
    <div className="space-y-6" data-clarity-mask="true">
      <div className="space-y-6 rounded-xl border bg-card p-5 md:p-6">
        <div className="grid gap-6 md:grid-cols-2">
          <EscolhaDeMarca />
          <Escolha rotulo="Tipo de projeto" opcoes={TIPOS_POR_MARCA[brand].map((id) => ({ id, rotulo: TIPOS[id].rotulo }))} valor={view} onChange={setView} />
          <Escolha<TemaPrompt> rotulo="Tema" opcoes={TEMAS} valor={tema} onChange={setTema} />
          <Escolha<Formato> rotulo="Formato" opcoes={FORMATOS} valor={formato} onChange={setFormato} />
        </div>

        <div>
          <label htmlFor="ai-food-pedido" className="mb-2 block text-sm font-medium font-roboto">O que você quer criar</label>
          <Textarea
            id="ai-food-pedido"
            value={pedido}
            onChange={(e) => setPedido(e.target.value)}
            rows={3}
            placeholder="Ex.: landing page de captação para um evento online, com inscrição e dúvidas"
          />
        </div>

        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-medium font-roboto" aria-live="polite">
              Componentes <span className="font-normal text-muted-foreground tabular-nums">({escolhidos.length} de {disponiveis.length})</span>
            </p>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="ghost" disabled={marcados === null} onClick={() => setMarcados(null)}>Usar sugestão</Button>
              <Button type="button" size="sm" variant="ghost" disabled={!escolhidos.length} onClick={() => setMarcados([])}>Limpar</Button>
            </div>
          </div>
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar componente" aria-label="Buscar componente" className="pl-9" />
          </div>
          <div className="max-h-72 space-y-5 overflow-y-auto [scrollbar-color:hsl(var(--border))_transparent] rounded-lg border p-4">
            {grupos.map((g) => (
              <div key={g.id} role="group" aria-label={categoryLabels[g.id]}>
                <p className="mb-1 text-xs font-medium text-muted-foreground font-roboto">{categoryLabels[g.id]}</p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3">
                  {g.itens.map((s) => (
                    <label key={s.id} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-md px-2 text-sm font-roboto hover:bg-muted">
                      <Checkbox checked={escolhidos.includes(s.id)} onCheckedChange={() => alternar(s.id)} />
                      {s.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {!grupos.length && <p className="py-4 text-center text-sm text-muted-foreground">Nenhum componente com “{busca.trim()}”.</p>}
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-3 text-sm font-roboto">
          <Checkbox checked={comCodigo} onCheckedChange={(v) => setComCodigo(v === true)} className="mt-0.5" />
          <span>
            Incluir o código de referência
            <span className="block text-muted-foreground">Desmarque para um prompt menor, só com regras e comportamento.</span>
          </span>
        </label>
      </div>

      <PainelPrompt titulo={`${NOME_MARCA[brand]} · ${TIPOS[view].rotulo}`} texto={texto} arquivo={`ai-food-${brand}-${view}.md`} />
    </div>
  );
}

// ─── Arquivos por marca ─────────────────────────────────────────────────────

function Arquivos() {
  const { brand } = useBrand();
  const url = new URL(publicUrl(`/ai-food/${brand}.md`), window.location.origin).href;
  const instrucao = `Este projeto usa o design system da ${NOME_MARCA[brand]}, e só ele.
Antes de criar ou mudar qualquer tela, leia ${url} e siga à risca.
Antes de criar um componente, abra o arquivo dele, listado na seção "Componentes".
Não use cor, fonte ou componente de outro design system.`;

  return (
    <div className="space-y-6">
      <div className="space-y-6 rounded-xl border bg-card p-5 md:p-6">
        <EscolhaDeMarca />
        <div>
          <p className="mb-2 text-sm font-medium font-roboto">Endereço do design system</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <code className="min-w-0 flex-1 break-all rounded-lg border bg-muted/40 px-3 py-2.5 text-xs">{url}</code>
            <div className="flex gap-2">
              <Button asChild size="sm" variant="outline">
                <a href={url} target="_blank" rel="noopener noreferrer">Abrir <ArrowUpRight /></a>
              </Button>
              <BotaoCopiar texto={url} />
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground font-roboto">
            Para IA que lê endereços, como Claude Code e Cursor. O arquivo se atualiza a cada publicação do site.
          </p>
        </div>
      </div>
      <PainelPrompt titulo="Cole no CLAUDE.md, AGENTS.md ou nas regras do Cursor" texto={instrucao} arquivo={`regras-${brand}.md`} />
    </div>
  );
}

// ─── Conferidor ─────────────────────────────────────────────────────────────

function Resultado({ codigo, marca }: { codigo: string; marca: Marca }) {
  const achados = useMemo(() => conferir(codigo, marca), [codigo, marca]);
  const erros = achados.filter((a) => a.nivel === "erro").length;
  const avisos = achados.length - erros;

  if (!achados.length) {
    return (
      <div role="status" className="flex items-start gap-3 rounded-xl border border-success/40 bg-success/10 p-5">
        <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
        <p className="text-sm font-roboto">Nada fora da {NOME_MARCA[marca]} em cor, fonte e token. Comportamento e layout ainda pedem o seu olho.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm font-medium font-roboto tabular-nums">
          {erros} {erros === 1 ? "erro" : "erros"} e {avisos} {avisos === 1 ? "aviso" : "avisos"}
        </p>
        <BotaoCopiar texto={pedidoDeCorrecao(achados, marca)} rotulo="Copiar correções para a IA" />
      </div>
      <ul className="divide-y rounded-xl border bg-card">
        {achados.map((a) => {
          const Icone = a.nivel === "erro" ? CircleAlert : TriangleAlert;
          return (
            <li key={`${a.tipo}-${a.trecho}`} className="flex gap-3 p-4">
              <Icone className={cn("mt-0.5 h-4 w-4 shrink-0", a.nivel === "erro" ? "text-error" : "text-warning")} aria-label={a.nivel} />
              <div className="min-w-0 flex-1 text-sm font-roboto">
                <p className="font-medium">{a.titulo}</p>
                <p className="mt-1 break-words text-muted-foreground">
                  <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">{a.trecho}</code>{" "}
                  {a.linhas.length === 1 ? "na linha" : "nas linhas"} {a.linhas.slice(0, 8).join(", ")}
                  {a.linhas.length > 8 && ` e mais ${a.linhas.length - 8}`}
                </p>
                <p className="mt-1">{a.sugestao}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Conferidor() {
  const { brand } = useBrand();
  const [codigo, setCodigo] = useState("");
  const adiado = useDeferredValue(codigo);

  return (
    // O Clarity grava a sessão: o que a pessoa cola aqui não pode ir junto.
    <div className="space-y-6" data-clarity-mask="true">
      <div className="space-y-6 rounded-xl border bg-card p-5 md:p-6">
        <EscolhaDeMarca />
        <div>
          <label htmlFor="ai-food-codigo" className="mb-2 block text-sm font-medium font-roboto">Código que a IA gerou</label>
          <Textarea
            id="ai-food-codigo"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            rows={10}
            spellCheck={false}
            placeholder="Cole aqui o HTML, CSS ou React"
            className="max-h-96 font-mono text-xs"
          />
          <p className="mt-2 text-sm text-muted-foreground font-roboto">A conferência roda no seu navegador. O código não é enviado para lugar nenhum.</p>
        </div>
      </div>
      {adiado.trim() && <Resultado codigo={adiado} marca={brand} />}
    </div>
  );
}

// ─── Por componente ─────────────────────────────────────────────────────────

function PorComponente({ catalogo }: { catalogo: ComponenteCatalogo[] }) {
  const { brand } = useBrand();
  const [busca, setBusca] = useState("");
  const termo = busca.trim().toLowerCase();
  const ids = useMemo(() => secoesDaMarca(catalogo, brand), [catalogo, brand]);
  const itens = sections.filter((s) => ids.includes(s.id) && (!termo || `${s.label} ${s.keywords ?? ""}`.toLowerCase().includes(termo)));

  return (
    <div className="space-y-4">
      <p className="max-w-3xl text-sm text-muted-foreground font-roboto">
        Cada componente tem o próprio AI-Food, na barra embaixo do exemplo. Ele leva o código, o comportamento e os estados, já na marca escolhida.
      </p>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar componente" aria-label="Buscar componente" className="pl-9" />
      </div>
      <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {itens.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              className="group flex min-h-11 items-center gap-3 border-b text-sm font-roboto hover:text-primary-emphasis focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <s.icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="flex-1">{s.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
            </a>
          </li>
        ))}
      </ul>
      {!itens.length && <p className="py-4 text-center text-sm text-muted-foreground">Nenhum componente com “{busca.trim()}”.</p>}
    </div>
  );
}

// ─── Página ─────────────────────────────────────────────────────────────────

const ABAS = [
  { id: "montador", rotulo: "Montador", icone: Hammer },
  { id: "arquivos", rotulo: "Arquivos por marca", icone: FileText },
  { id: "conferidor", rotulo: "Conferidor", icone: ClipboardCheck },
  { id: "componentes", rotulo: "Por componente", icone: Layers },
] as const;

export function AIFood() {
  const { brand } = useBrand();
  const { catalogo, falhou, tentarDeNovo } = useCatalogoAIFood();

  const comCatalogo = (render: (c: ComponenteCatalogo[]) => React.ReactNode) =>
    catalogo ? (
      render(catalogo)
    ) : falhou ? (
      <div role="alert" className="flex flex-wrap items-center gap-3 rounded-xl border p-5 text-sm font-roboto">
        Não deu para carregar os componentes.
        <Button size="sm" variant="outline" onClick={tentarDeNovo}>Tentar de novo</Button>
      </div>
    ) : (
      <div aria-busy="true" className="space-y-4">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-60 w-full rounded-xl" />
      </div>
    );

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <Bot className="h-6 w-6" />
          <h2 className="text-2xl font-bold font-anek">AI-Food</h2>
          <Badge variant="secondary">{NOME_MARCA[brand]}</Badge>
        </div>
        <p className="max-w-3xl text-muted-foreground font-roboto">
          Ensina o design system para qualquer IA. Cada prompt fala de uma marca só, com as cores reais dela e o comportamento dos componentes.
        </p>
      </div>

      <Tabs defaultValue="montador" className="space-y-6">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 lg:grid-cols-4">
          {ABAS.map((a) => (
            <TabsTrigger key={a.id} value={a.id} className="min-h-10 gap-2 whitespace-normal">
              <a.icone className="hidden h-4 w-4 sm:block" />
              {a.rotulo}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="montador">{comCatalogo((c) => <Montador catalogo={c} />)}</TabsContent>
        <TabsContent value="arquivos"><Arquivos /></TabsContent>
        <TabsContent value="conferidor" forceMount className="data-[state=inactive]:hidden"><Conferidor /></TabsContent>
        <TabsContent value="componentes">{comCatalogo((c) => <PorComponente catalogo={c} />)}</TabsContent>
      </Tabs>
    </div>
  );
}
