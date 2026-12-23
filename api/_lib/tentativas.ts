/**
 * Freio de tentativas por IP. A contagem fica na memória da instância, então é
 * uma primeira barreira: o limite que vale para todas as instâncias é uma
 * regra no Firewall da Vercel (ver docs/area-de-resultados.md).
 */

const JANELA_MS = 15 * 60 * 1000;
const MAXIMO = 8;
const MAXIMO_DE_IPS = 5000;

const erros = new Map<string, { total: number; expira: number }>();

export function ipDe(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "desconhecido";
}

/** Segundos até poder tentar de novo; 0 quando está liberado. */
export function esperaRestante(ip: string, agora = Date.now()): number {
  const registro = erros.get(ip);
  if (!registro || registro.expira <= agora || registro.total < MAXIMO) return 0;
  return Math.ceil((registro.expira - agora) / 1000);
}

export function registrarErro(ip: string, agora = Date.now()): void {
  const registro = erros.get(ip);
  if (registro && registro.expira > agora) {
    registro.total++;
    return;
  }
  if (erros.size >= MAXIMO_DE_IPS) {
    for (const [chave, r] of erros) if (r.expira <= agora) erros.delete(chave);
    if (erros.size >= MAXIMO_DE_IPS) erros.delete(erros.keys().next().value as string);
  }
  erros.set(ip, { total: 1, expira: agora + JANELA_MS });
}

export function limparErros(ip: string): void {
  erros.delete(ip);
}
