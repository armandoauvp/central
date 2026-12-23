import { esquemaResumo, type Dashboard } from "../_lib/formato.js";
import { responder, temSessao } from "../_lib/sessao.js";

const LIMITE_MS = 8000;

const FONTES = [
  { id: "csat", nome: "CSAT da Escola", descricao: "Satisfação com aulas e e-books, por módulo.", variavel: "RESULTADOS_CSAT" },
  { id: "nps", nome: "NPS da Escola", descricao: "Recomendação dos alunos, por turma.", variavel: "RESULTADOS_NPS" },
] as const;

/** Só https: a chave viaja no cabeçalho. */
function origemSegura(endereco: string | undefined): string | null {
  try {
    const url = new URL(endereco?.trim() ?? "");
    return url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}

async function consultar({ id, nome, descricao, variavel }: (typeof FONTES)[number]): Promise<Dashboard> {
  const endereco = origemSegura(process.env[`${variavel}_URL`]);
  const chave = process.env[`${variavel}_TOKEN`]?.trim();
  const base = { id, nome, descricao, endereco, resumo: null };
  if (!endereco || !chave) return { ...base, estado: "nao-ligado" };
  try {
    const resposta = await fetch(`${endereco}/api/resumo`, {
      headers: { Authorization: `Bearer ${chave}`, Accept: "application/json" },
      redirect: "error", // não leva a chave para outro endereço
      signal: AbortSignal.timeout(LIMITE_MS),
    });
    if (!resposta.ok) throw new Error(`status ${resposta.status}`);
    return { ...base, estado: "ligado", resumo: esquemaResumo.parse(await resposta.json()) };
  } catch (erro) {
    console.error(`[resultados] ${id} indisponível:`, erro instanceof Error ? erro.name : "erro");
    return { ...base, estado: "indisponivel" };
  }
}

export async function GET(request: Request): Promise<Response> {
  if (!temSessao(request)) return responder(401, { erro: "sem_sessao" });
  return responder(200, await Promise.all(FONTES.map(consultar)));
}
