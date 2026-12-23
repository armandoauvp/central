import { cookieDeSessao, criarToken, responder, senhaConfere, senhaConfigurada } from "../_lib/sessao.js";
import { esperaRestante, ipDe, limparErros, registrarErro } from "../_lib/tentativas.js";

const TAMANHO_MAXIMO = 200;

async function lerSenha(request: Request): Promise<string | null> {
  // Só JSON: um formulário de outro site não consegue enviar esse tipo sem permissão.
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  try {
    const corpo = (await request.json()) as { senha?: unknown } | null;
    const senha = corpo?.senha;
    return typeof senha === "string" && senha.length > 0 && senha.length <= TAMANHO_MAXIMO ? senha : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request): Promise<Response> {
  const senha = senhaConfigurada();
  if (!senha) return responder(503, { erro: "nao_configurado" });

  const ip = ipDe(request);
  const espera = esperaRestante(ip);
  if (espera > 0) return responder(429, { erro: "muitas_tentativas" }, { "Retry-After": String(espera) });

  const tentativa = await lerSenha(request);
  if (tentativa === null) return responder(400, { erro: "pedido_invalido" });

  if (!senhaConfere(tentativa, senha)) {
    registrarErro(ip);
    return responder(401, { erro: "senha_incorreta" });
  }

  limparErros(ip);
  return responder(200, { autenticado: true }, { "Set-Cookie": cookieDeSessao(criarToken(senha)) });
}
