import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Sessão da área de resultados. A senha vive só na variável RESULTADOS_SENHA
 * da Vercel; o repositório é público e nunca a contém.
 *
 * A chave que assina o cookie é derivada da senha: trocar a senha derruba
 * todas as sessões abertas, sem segunda variável para manter.
 */

export const COOKIE = "__Host-auvp-resultados";
export const DURACAO_S = 12 * 60 * 60;
export const TAMANHO_MINIMO = 12;

/** Senha configurada, ou null se faltar ou for curta demais (a área fica fechada). */
export function senhaConfigurada(): string | null {
  const senha = process.env.RESULTADOS_SENHA?.trim();
  return senha && senha.length >= TAMANHO_MINIMO ? senha : null;
}

const resumo = (texto: string) => createHash("sha256").update(texto).digest();

export function senhaConfere(tentativa: string, senha: string): boolean {
  // Compara resumos de mesmo tamanho, em tempo constante.
  return timingSafeEqual(resumo(tentativa.trim()), resumo(senha));
}

let chaveGuardada: { senha: string; chave: Buffer } | null = null;

function chaveDe(senha: string): Buffer {
  // scrypt é lento de propósito: um cookie vazado não serve para testar senhas em massa.
  if (chaveGuardada?.senha !== senha) {
    chaveGuardada = { senha, chave: scryptSync(senha, "auvp-central-resultados-v1", 32) };
  }
  return chaveGuardada.chave;
}

const assinar = (expira: string, senha: string) =>
  createHmac("sha256", chaveDe(senha)).update(expira).digest("base64url");

export function criarToken(senha: string, agora = Date.now()): string {
  const expira = String(agora + DURACAO_S * 1000);
  return `${expira}.${assinar(expira, senha)}`;
}

export function tokenValido(token: string | undefined, senha: string, agora = Date.now()): boolean {
  const [expira, assinatura, ...resto] = (token ?? "").split(".");
  if (!expira || !assinatura || resto.length > 0 || !/^\d+$/.test(expira)) return false;
  const recebida = Buffer.from(assinatura);
  const esperada = Buffer.from(assinar(expira, senha));
  if (recebida.length !== esperada.length || !timingSafeEqual(recebida, esperada)) return false;
  return Number(expira) > agora;
}

export function cookieDeSessao(token: string, duracao = DURACAO_S): string {
  return `${COOKIE}=${token}; Path=/; Max-Age=${duracao}; HttpOnly; Secure; SameSite=Strict`;
}

/** Toda rota que entrega resultado chama isto antes de ler qualquer dado. */
export function temSessao(request: Request): boolean {
  const senha = senhaConfigurada();
  if (!senha) return false;
  const par = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`));
  return tokenValido(par?.slice(COOKIE.length + 1), senha);
}

export function responder(status: number, corpo: unknown, extras: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "private, no-store", ...extras },
  });
}
