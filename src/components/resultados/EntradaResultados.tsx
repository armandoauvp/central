import React, { useId, useState } from "react";
import { Eye, EyeOff, LoaderCircle, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { entrar, type RespostaEntrada } from "@/lib/resultados";

function mensagemDe(resposta: Exclude<RespostaEntrada, { ok: true }>): string {
  if (resposta.motivo === "espera") {
    const { minutos } = resposta;
    return `Muitas tentativas seguidas. Tente de novo em ${minutos} ${minutos === 1 ? "minuto" : "minutos"}.`;
  }
  if (resposta.motivo === "senha") return "Senha incorreta. Confira e tente de novo.";
  if (resposta.motivo === "nao-configurada") return "A senha desta área ainda não foi cadastrada na Vercel.";
  return "Não foi possível conferir a senha agora. Tente de novo em instantes.";
}

/** Formulário de senha. Quem confere é o servidor; aqui não existe senha nenhuma. */
export function EntradaResultados({ onEntrar }: { onEntrar: () => void }) {
  const id = useId();
  const [senha, setSenha] = useState("");
  const [visivel, setVisivel] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!senha || enviando) return;
    setEnviando(true);
    const resposta = await entrar(senha);
    setEnviando(false);
    if (resposta.ok === true) return onEntrar();
    setErro(mensagemDe(resposta));
  };

  return (
    <form onSubmit={enviar} className="mx-auto w-full max-w-sm space-y-4 rounded-xl border bg-card p-6">
      <div className="space-y-2">
        <Label htmlFor={id}>Senha de acesso</Label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id={id}
            type={visivel ? "text" : "password"}
            autoComplete="current-password"
            value={senha}
            onChange={(e) => {
              setSenha(e.target.value);
              setErro(null);
            }}
            aria-invalid={erro !== null}
            aria-describedby={erro ? `${id}-erro` : undefined}
            className={cn("pl-10 pr-10", erro && "border-destructive focus-visible:ring-destructive")}
          />
          <button
            type="button"
            onClick={() => setVisivel((v) => !v)}
            aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
          >
            {visivel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {erro && (
          <p id={`${id}-erro`} role="alert" className="text-sm text-destructive">
            {erro}
          </p>
        )}
      </div>
      <Button type="submit" className="w-full" disabled={!senha || enviando} aria-busy={enviando}>
        {enviando && <LoaderCircle className="h-4 w-4 animate-spin" />}
        Entrar
      </Button>
    </form>
  );
}
