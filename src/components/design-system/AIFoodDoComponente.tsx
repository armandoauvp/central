import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PainelPrompt } from "@/components/design-system/PainelPrompt";
import { useBrand } from "@/contexts/BrandContext";
import { useSystemView } from "@/contexts/ViewContext";
import { useCatalogoAIFood } from "@/hooks/use-catalogo-ai-food";
import { NOME_MARCA } from "@/lib/ai-food/adaptar-codigo";
import { promptComponente } from "@/lib/ai-food/gerador";
import type { ComponenteCatalogo } from "@/lib/ai-food/tipos";

interface Props {
  titulo: string;
  /** Usado se o componente ainda não estiver no catálogo. */
  reserva?: Pick<ComponenteCatalogo, "descricao" | "react" | "html">;
  className?: string;
}

/** Prompt de um componente, na marca escolhida no topo da página. */
export function AIFoodDoComponente({ titulo, reserva, className }: Props) {
  const { brand } = useBrand();
  const { view } = useSystemView();
  const { catalogo, falhou, tentarDeNovo } = useCatalogoAIFood();
  const ref = useRef<HTMLDivElement>(null);
  const [secao, setSecao] = useState<string | null>(null);

  // A ficha de comportamento é por seção: descobre em qual <section> está.
  useLayoutEffect(() => setSecao(ref.current?.closest("section[id]")?.id ?? ""), []);

  const texto = useMemo(() => {
    if (!catalogo || secao === null) return null;
    const achado = catalogo.find((c) => c.titulo === titulo && c.secao === secao);
    const componente = achado ?? { secao, titulo, descricao: "", react: "", html: "", ...reserva };
    return promptComponente({ marca: brand, tipo: view, componentes: [componente] });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reserva é objeto novo a cada render
  }, [catalogo, secao, titulo, brand, view]);

  return (
    <div ref={ref}>
      {texto ? (
        <PainelPrompt titulo={`AI-Food · ${titulo} · ${NOME_MARCA[brand]}`} texto={texto} arquivo={`ai-food-${brand}-${secao || "componente"}.md`} className={className} />
      ) : (
        <div className="flex items-center gap-3 border-t px-6 py-5 text-sm text-muted-foreground" role="status">
          {falhou ? (
            <>
              Não deu para carregar o prompt.
              <Button size="sm" variant="outline" onClick={tentarDeNovo}>Tentar de novo</Button>
            </>
          ) : (
            "Montando o prompt..."
          )}
        </div>
      )}
    </div>
  );
}
