import React from "react";
import { TeamPhoto } from "@/components/TeamPhoto";
import { cn } from "@/lib/utils";
import { formatar, type Indicador, type Pessoa } from "@/lib/resultados";

export const TEXTO = "text-sm font-roboto text-muted-foreground";

export function Aviso({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md space-y-4 rounded-xl border bg-card p-6 text-center">
      <h2 className="font-anek text-xl font-bold text-foreground">{titulo}</h2>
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

const iniciais = (nome: string) => {
  const partes = nome.split(/\s+/);
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
};

/** Quem já saiu do produto aparece com a foto apagada e em cinza. */
export function FotoPessoa({ pessoa, className }: { pessoa: Pessoa; className?: string }) {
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

interface SerieEmBarras {
  titulo: string;
  formato: Indicador["formato"];
  fonte?: string;
  pontos: { rotulo?: string; valor?: number }[];
}

/** Uma série só, com o valor escrito em cada linha: dispensa eixo, legenda e tooltip. */
export function Barras({ titulo, formato, fonte, pontos }: SerieEmBarras) {
  const maior = Math.max(...pontos.map((p) => p.valor), 1);
  return (
    <figure className="rounded-xl border bg-card p-5">
      <figcaption className="mb-4">
        <h4 className="font-anek text-base font-bold text-foreground">{titulo}</h4>
        {fonte && <p className="text-xs font-roboto text-muted-foreground">Fonte: {fonte}</p>}
      </figcaption>
      {/* Uma grade só para todas as linhas: é o que mantém as barras na mesma escala. */}
      <ul className="grid grid-cols-[fit-content(8rem)_1fr_auto] gap-x-3 gap-y-2">
        {pontos.map((p) => (
          <li key={p.rotulo} className="col-span-3 grid grid-cols-subgrid items-center text-sm font-roboto">
            <span className="text-muted-foreground">{p.rotulo}</span>
            <span aria-hidden className="h-3">
              <span
                className="block h-full rounded-r bg-[hsl(var(--chart-1))]"
                style={{ width: `${(Math.max(p.valor, 0) / maior) * 100}%` }}
              />
            </span>
            <span className="text-right font-medium tabular-nums text-foreground">{formatar(p.valor, formato)}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
