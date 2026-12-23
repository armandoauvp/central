import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

/** Copia e avisa quando o navegador nega (página sem HTTPS, permissão bloqueada). */
export function BotaoCopiar({ texto, rotulo = "Copiar", className }: { texto: string; rotulo?: string; className?: string }) {
  const [copiado, setCopiado] = useState(false);
  const espera = useRef<ReturnType<typeof setTimeout>>();
  const { toast } = useToast();

  useEffect(() => () => clearTimeout(espera.current), []);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      clearTimeout(espera.current);
      espera.current = setTimeout(() => setCopiado(false), 2500);
    } catch {
      toast({ variant: "destructive", title: "Não deu para copiar", description: "Selecione o texto e use Ctrl+C, ou baixe o arquivo." });
    }
  };

  return (
    <Button type="button" size="sm" onClick={copiar} className={className}>
      {copiado ? <Check /> : <Copy />}
      <span aria-live="polite">{copiado ? "Copiado" : rotulo}</span>
    </Button>
  );
}

function baixar(nome: string, texto: string) {
  const url = URL.createObjectURL(new Blob([texto], { type: "text/markdown;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

interface PainelPromptProps {
  titulo: string;
  texto: string;
  /** nome do .md baixado */
  arquivo: string;
  className?: string;
  altura?: string;
}

/** Texto pronto para IA, com copiar, baixar e o tamanho estimado. */
export function PainelPrompt({ titulo, texto, arquivo, className, altura = "max-h-[420px]" }: PainelPromptProps) {
  // Cerca de 3,6 caracteres por token em português com código.
  const milTokens = Math.round(texto.length / 3600);
  return (
    <div className={cn("rounded-xl border bg-card text-card-foreground overflow-hidden", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/40 px-5 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold font-anek truncate">{titulo}</p>
          <p className="text-xs text-muted-foreground font-roboto tabular-nums">{milTokens ? `cerca de ${milTokens} mil tokens` : "menos de mil tokens"}</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={() => baixar(arquivo, texto)}>
            <Download />
            Baixar .md
          </Button>
          <BotaoCopiar texto={texto} />
        </div>
      </div>
      <pre
        tabIndex={0}
        aria-label={titulo}
        className={cn("overflow-y-auto [scrollbar-color:hsl(var(--border))_transparent] whitespace-pre-wrap break-words p-5 font-mono text-[12px] leading-relaxed text-foreground/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", altura)}
      >
        {texto}
      </pre>
    </div>
  );
}
