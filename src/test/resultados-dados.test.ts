// @vitest-environment node
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE, criarToken } from "../../api/_lib/sessao";
import { GET as dados } from "../../api/resultados/dados";
import { GET as dashboards } from "../../api/resultados/dashboards";
import { resultadosFicticios } from "./resultados-ficticios";

const VARIAVEIS = ["CSAT_URL", "CSAT_TOKEN", "NPS_URL", "NPS_TOKEN", "ARQUIVO"].map((v) => `RESULTADOS_${v}`);
const SENHA = "senha-ficticia-de-teste";
let pasta = "";

const pedido = (comSessao = true) =>
  new Request("http://localhost/api/resultados/dados", {
    headers: comSessao ? { cookie: `${COOKIE}=${criarToken(SENHA)}` } : {},
  });

const comArquivo = async (texto: string) => {
  process.env.RESULTADOS_ARQUIVO = join(pasta, "resultados.json");
  await writeFile(process.env.RESULTADOS_ARQUIVO, texto);
  return dados(pedido());
};

beforeEach(async () => {
  process.env.RESULTADOS_SENHA = SENHA;
  pasta = await mkdtemp(join(tmpdir(), "resultados-"));
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(async () => {
  for (const v of ["RESULTADOS_SENHA", ...VARIAVEIS]) delete process.env[v];
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  await rm(pasta, { recursive: true });
});

describe("dados dos produtos", () => {
  it("não lê nada sem sessão", async () => {
    process.env.RESULTADOS_ARQUIVO = join(pasta, "nao-existe.json");
    expect((await dados(pedido(false))).status).toBe(401);
  });

  it("entrega o arquivo válido, sem cache", async () => {
    const resposta = await comArquivo("\uFEFF" + JSON.stringify(resultadosFicticios));
    expect(resposta.status).toBe(200);
    expect(resposta.headers.get("cache-control")).toContain("no-store");
    expect(await resposta.json()).toEqual(resultadosFicticios);
  });

  it("avisa quando o arquivo ainda não foi enviado ou não pode ser lido", async () => {
    expect((await dados(pedido())).status).toBe(404);
    process.env.RESULTADOS_ARQUIVO = join(pasta, "nao-existe.json");
    expect((await dados(pedido())).status).toBe(502);
  });

  it("aponta o campo errado sem repetir o valor", async () => {
    const errado = structuredClone(resultadosFicticios) as unknown as { produtos: { indicadores: { valor: unknown }[] }[] };
    errado.produtos[0].indicadores[0].valor = "R$ 987.654";
    const resposta = await comArquivo(JSON.stringify(errado));
    const corpo = await resposta.text();
    expect(resposta.status).toBe(422);
    expect(corpo).toContain("produtos.0.indicadores.0.valor");
    expect(corpo).not.toContain("987.654");
    expect((await comArquivo("{ quebrado")).status).toBe(422);
  });

  it("recusa dois produtos com o mesmo endereço", async () => {
    const [produto] = resultadosFicticios.produtos;
    expect((await comArquivo(JSON.stringify({ ...resultadosFicticios, produtos: [produto, produto] }))).status).toBe(422);
  });
});

describe("dashboards da Escola", () => {
  const resumo = {
    atualizadoEm: "2026-01-01T12:00:00Z",
    indicadores: [{ rotulo: "Geral", valor: 50, formato: "nota" }],
  };
  const ligar = () => {
    process.env.RESULTADOS_CSAT_URL = "https://csat.example.com";
    process.env.RESULTADOS_CSAT_TOKEN = "chave-ficticia";
  };

  it("não consulta nada sem sessão nem sem chave", async () => {
    const busca = vi.fn();
    vi.stubGlobal("fetch", busca);
    expect((await dashboards(pedido(false))).status).toBe(401);
    const lista = await (await dashboards(pedido())).json();
    expect(lista.map((d: { estado: string }) => d.estado)).toEqual(["nao-ligado", "nao-ligado"]);
    expect(busca).not.toHaveBeenCalled();
  });

  it("repassa só o que está no contrato e nunca a chave", async () => {
    ligar();
    const busca = vi.fn(async (..._: unknown[]) => Response.json({ ...resumo, comentarios: ["texto de aluno"] }));
    vi.stubGlobal("fetch", busca);
    const texto = await (await dashboards(pedido())).text();
    expect(busca.mock.calls[0][0]).toBe("https://csat.example.com/api/resumo");
    expect(JSON.parse(texto)[0]).toMatchObject({ estado: "ligado", resumo });
    expect(texto).not.toContain("texto de aluno");
    expect(texto).not.toContain("chave-ficticia");
  });

  it("um dashboard fora do ar ou fora do contrato não derruba a página", async () => {
    ligar();
    for (const resposta of [new Response("erro", { status: 500 }), Response.json({ outro: 1 })]) {
      vi.stubGlobal("fetch", vi.fn(async () => resposta));
      const lista = await (await dashboards(pedido())).json();
      expect(lista[0]).toMatchObject({ estado: "indisponivel", resumo: null });
    }
  });

  it("não manda a chave para endereço sem https", async () => {
    ligar();
    process.env.RESULTADOS_CSAT_URL = "http://csat.example.com";
    const busca = vi.fn();
    vi.stubGlobal("fetch", busca);
    expect((await (await dashboards(pedido())).json())[0].estado).toBe("nao-ligado");
    expect(busca).not.toHaveBeenCalled();
  });
});
