/** Conversa com api/resultados/*, que só existe na versão da Vercel. */
import type { Dashboard, Formato, Indicador, Resultados } from "../../api/_lib/formato";

export type { Dashboard, Formato, Indicador, Medida, Pessoa, Produto, Resultados } from "../../api/_lib/formato";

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

export type Leitura<T> =
  | { estado: "ok"; dados: T }
  | { estado: "sem-sessao" | "sem-dados" | "erro" }
  | { estado: "invalido"; problemas: string[] };

async function ler<T>(rota: string): Promise<Leitura<T>> {
  try {
    const resposta = await fetch(rota, { cache: "no-store" });
    if (resposta.ok) return { estado: "ok", dados: (await resposta.json()) as T };
    if (resposta.status === 401) return { estado: "sem-sessao" };
    if (resposta.status === 404) return { estado: "sem-dados" };
    if (resposta.status === 422) {
      const corpo = (await resposta.json()) as { problemas?: string[] };
      return { estado: "invalido", problemas: corpo.problemas ?? [] };
    }
    return { estado: "erro" };
  } catch {
    return { estado: "erro" };
  }
}

export const lerResultados = () => ler<Resultados>("/api/resultados/dados");
export const lerDashboards = () => ler<Dashboard[]>("/api/resultados/dashboards");

const comCasas = (minimo: number, maximo: number) =>
  new Intl.NumberFormat("pt-BR", { minimumFractionDigits: minimo, maximumFractionDigits: maximo });

export function formatar(valor: number, formato: Formato): string {
  if (formato === "moeda") return `R$\u00a0${comCasas(Number.isInteger(valor) ? 0 : 2, 2).format(valor)}`;
  if (formato === "percentual") return `${comCasas(0, 1).format(valor)}%`;
  return comCasas(0, formato === "nota" ? 1 : 0).format(valor);
}

/** Versão curta, para dentro das bolhas: "527 mil", "5,85 mi". */
export const formatarCurto = (valor: number, formato: Formato) =>
  `${formato === "moeda" ? "R$\u00a0" : ""}${new Intl.NumberFormat("pt-BR", { notation: "compact", maximumSignificantDigits: 3 }).format(valor)}`;

type Numero = Pick<Indicador, "valor" | "formato"> & { prefixo?: string };

export const textoDoNumero = ({ valor, formato, prefixo }: Numero) =>
  prefixo ? `${prefixo} ${formatar(valor, formato)}` : formatar(valor, formato);
