import { cookieDeSessao, responder } from "../_lib/sessao.js";

export function POST(): Response {
  return responder(200, { autenticado: false }, { "Set-Cookie": cookieDeSessao("", 0) });
}
