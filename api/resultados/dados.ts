import { lerArquivo } from "../_lib/dados.js";
import { esquemaResultados, problemasDe } from "../_lib/formato.js";
import { responder, temSessao } from "../_lib/sessao.js";

export async function GET(request: Request): Promise<Response> {
  if (!temSessao(request)) return responder(401, { erro: "sem_sessao" });

  let texto: string | null;
  try {
    texto = await lerArquivo();
  } catch (erro) {
    console.error("[resultados] leitura do arquivo falhou:", erro instanceof Error ? erro.name : "erro");
    return responder(502, { erro: "armazenamento_indisponivel" });
  }
  if (texto === null) return responder(404, { erro: "sem_dados" });

  let conteudo: unknown;
  try {
    conteudo = JSON.parse(texto.replace(/^\uFEFF/, ""));
  } catch {
    return responder(422, { erro: "arquivo_invalido", problemas: ["arquivo: não é um JSON válido"] });
  }
  const lido = esquemaResultados.safeParse(conteudo);
  if (!lido.success) return responder(422, { erro: "arquivo_invalido", problemas: problemasDe(lido.error) });
  return responder(200, lido.data);
}
