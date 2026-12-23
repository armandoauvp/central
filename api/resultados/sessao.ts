import { responder, senhaConfigurada, temSessao } from "../_lib/sessao.js";

export function GET(request: Request): Response {
  if (!senhaConfigurada()) return responder(503, { erro: "nao_configurado" });
  return responder(200, { autenticado: temSessao(request) });
}
