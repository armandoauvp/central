import { useEffect, useState } from "react";
import type { ComponenteCatalogo } from "@/lib/ai-food/tipos";

let pedido: Promise<ComponenteCatalogo[]> | null = null;

/** O catálogo tem o código de todos os componentes: só baixa quando alguém abre um AI-Food. */
const carregar = () =>
  (pedido ??= import("virtual:ai-food/catalogo").then(
    (m) => m.default,
    (erro) => {
      pedido = null; // deixa tentar de novo
      throw erro;
    },
  ));

export function useCatalogoAIFood() {
  const [catalogo, setCatalogo] = useState<ComponenteCatalogo[] | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let vivo = true;
    setFalhou(false);
    carregar().then(
      (c) => vivo && setCatalogo(c),
      () => vivo && setFalhou(true),
    );
    return () => {
      vivo = false;
    };
  }, [tentativa]);

  return { catalogo, falhou, tentarDeNovo: () => setTentativa((t) => t + 1) };
}
