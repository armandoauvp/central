import React, { useEffect, useRef, useState } from "react";
import { TeamPhoto } from "@/components/TeamPhoto";
import { cn } from "@/lib/utils";
import { formatar, textoDoNumero, type Indicador, type Pessoa } from "@/lib/resultados";

export const TEXTO = "text-sm font-roboto text-muted-foreground";
export const FOCO =
  "rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background";

export function Aviso({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md space-y-4 py-8 text-center">
      <h2 className="font-anek text-2xl font-bold text-foreground">{titulo}</h2>
      {children}
    </div>
  );
}

export function Carregando({ children }: { children: string }) {
  return (
    <p role="status" className={`${TEXTO} text-center`}>
      {children}
    </p>
  );
}

const DURACAO_MS = 550;

/** Número que corre até o valor novo. O leitor de tela recebe só o valor final. */
export function NumeroVivo({ className, ...numero }: Pick<Indicador, "valor" | "formato" | "prefixo"> & { className?: string }) {
  const { valor, formato, prefixo } = numero;
  const [exibido, setExibido] = useState(valor);
  const partida = useRef(valor);

  useEffect(() => {
    const de = partida.current;
    if (de === valor || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      partida.current = valor;
      setExibido(valor);
      return;
    }
    let quadro = 0;
    const inicio = performance.now();
    const passo = (agora: number) => {
      const t = Math.min(Math.max((agora - inicio) / DURACAO_MS, 0), 1);
      const atual = t === 1 ? valor : Math.round(de + (valor - de) * (1 - (1 - t) ** 3));
      partida.current = atual;
      setExibido(atual);
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    // Navegador ocupado ou aba em segundo plano param os quadros: o valor certo não espera por eles.
    const garantia = window.setTimeout(() => {
      cancelAnimationFrame(quadro);
      partida.current = valor;
      setExibido(valor);
    }, DURACAO_MS + 100);
    return () => {
      cancelAnimationFrame(quadro);
      clearTimeout(garantia);
    };
  }, [valor]);

  return (
    <span className={cn("tabular-nums", className)}>
      <span aria-hidden>
        {prefixo && <span className="mb-2 block font-roboto text-base font-normal">{prefixo}</span>}
        {formatar(exibido, formato)}
      </span>
      <span className="sr-only">{textoDoNumero(numero)}</span>
    </span>
  );
}

interface EscolhaProps<T extends string> {
  rotulo: string;
  opcoes: readonly { valor: T; nome: string }[];
  valor: T;
  onChange: (valor: T) => void;
  grande?: boolean;
  className?: string;
}

/** Escolha em texto corrido, sem caixa: a opção ativa ganha cor e um traço. */
export function Escolha<T extends string>({ rotulo, opcoes, valor, onChange, grande, className }: EscolhaProps<T>) {
  return (
    <div role="group" aria-label={rotulo} className={cn("flex flex-wrap", grande ? "gap-x-7 gap-y-2" : "gap-x-5 gap-y-2", className)}>
      {opcoes.map((o) => (
        <button
          key={o.valor}
          type="button"
          aria-pressed={o.valor === valor}
          onClick={() => onChange(o.valor)}
          className={cn(
            FOCO,
            "rounded-none border-b-2 pb-1 transition-colors duration-300",
            grande ? "font-anek text-2xl font-bold md:text-3xl" : "font-roboto text-sm font-medium",
            o.valor === valor
              ? "border-[hsl(var(--chart-1))] text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {o.nome}
        </button>
      ))}
    </div>
  );
}

const iniciais = (nome: string) => {
  const partes = nome.split(/\s+/);
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
};

type Retrato = Pick<Pessoa, "nome" | "time"> & { situacao?: Pessoa["situacao"] };

/** Quem já saiu do produto aparece com a foto apagada e em cinza. */
export function FotoPessoa({ pessoa, className }: { pessoa: Retrato; className?: string }) {
  const apagada = pessoa.situacao === "atuou" && "opacity-60 grayscale";
  const letras = (
    <span
      aria-hidden
      className={cn("flex items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground", className, apagada)}
    >
      {iniciais(pessoa.nome)}
    </span>
  );
  if (!pessoa.time) return letras;
  return <TeamPhoto id={pessoa.time} alt="" fallback={letras} className={cn("rounded-full bg-muted", className, apagada)} />;
}
