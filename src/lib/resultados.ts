/** Conversa com api/resultados/*, que só existe na versão da Vercel. */

export const URL_RESULTADOS_VERCEL = "https://central-produtos.vercel.app/resultados";

/** O GitHub Pages é estático: não há servidor para conferir a senha. */
export const semServidor = (host = window.location.hostname) => host.endsWith("github.io");

export type EstadoSessao = "aberta" | "fechada" | "nao-configurada" | "erro";

export type RespostaEntrada =
  | { ok: true }
  | { ok: false; motivo: "senha" | "nao-configurada" | "erro" }
  | { ok: false; motivo: "espera"; minutos: number };

export async function consultarSessao(): Promise<EstadoSessao> {
  try {
    const resposta = await fetch("/api/resultados/sessao", { cache: "no-store" });
    if (resposta.status === 503) return "nao-configurada";
    if (!resposta.ok) return "erro";
    const corpo = (await resposta.json()) as { autenticado?: boolean };
    return corpo.autenticado === true ? "aberta" : "fechada";
  } catch {
    return "erro";
  }
}

export async function entrar(senha: string): Promise<RespostaEntrada> {
  try {
    const resposta = await fetch("/api/resultados/entrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senha }),
    });
    if (resposta.ok) return { ok: true };
    if (resposta.status === 401) return { ok: false, motivo: "senha" };
    if (resposta.status === 503) return { ok: false, motivo: "nao-configurada" };
    if (resposta.status === 429) {
      const segundos = Number(resposta.headers.get("Retry-After")) || 60;
      return { ok: false, motivo: "espera", minutos: Math.ceil(segundos / 60) };
    }
    return { ok: false, motivo: "erro" };
  } catch {
    return { ok: false, motivo: "erro" };
  }
}

export async function sair(): Promise<boolean> {
  try {
    return (await fetch("/api/resultados/sair", { method: "POST" })).ok;
  } catch {
    return false;
  }
}
