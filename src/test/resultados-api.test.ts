// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { COOKIE, criarToken, DURACAO_S, temSessao, tokenValido } from "../../api/_lib/sessao";
import { POST as entrar } from "../../api/resultados/entrar";
import { POST as sair } from "../../api/resultados/sair";
import { GET as sessao } from "../../api/resultados/sessao";

const SENHA = "senha-ficticia-de-teste";
let ip = 0;

const pedir = (senha: unknown, opcoes: { ip?: string; tipo?: string } = {}) =>
  entrar(
    new Request("http://localhost/api/resultados/entrar", {
      method: "POST",
      headers: { "Content-Type": opcoes.tipo ?? "application/json", "x-forwarded-for": opcoes.ip ?? `10.0.0.${++ip}` },
      body: JSON.stringify({ senha }),
    }),
  );

const comCookie = (valor?: string) =>
  new Request("http://localhost/api/resultados/sessao", {
    headers: valor === undefined ? {} : { cookie: `outro=1; ${COOKIE}=${valor}` },
  });

beforeEach(() => {
  process.env.RESULTADOS_SENHA = SENHA;
});
afterEach(() => {
  delete process.env.RESULTADOS_SENHA;
});

describe("entrada na área de resultados", () => {
  it("abre com a senha certa e devolve um cookie que o JavaScript não lê", async () => {
    const resposta = await pedir(SENHA);
    expect(resposta.status).toBe(200);
    const cookie = resposta.headers.get("set-cookie")!;
    for (const regra of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/"]) expect(cookie).toContain(regra);
    expect(cookie).not.toContain(SENHA);

    const valor = cookie.split(";")[0].slice(COOKIE.length + 1);
    expect(await sessao(comCookie(valor)).json()).toEqual({ autenticado: true });
  });

  it("recusa senha errada, vazia, longa demais ou de outro tipo, sem cookie", async () => {
    const casos: [unknown, number][] = [["errada", 401], ["", 400], ["x".repeat(201), 400], [123, 400], [null, 400]];
    for (const [senha, status] of casos) {
      const resposta = await pedir(senha);
      expect(resposta.status).toBe(status);
      expect(resposta.headers.get("set-cookie")).toBeNull();
    }
    expect((await pedir(SENHA, { tipo: "text/plain" })).status).toBe(400);
  });

  it("fica fechada sem senha configurada ou com senha curta demais", async () => {
    const valida = criarToken(SENHA);
    for (const senha of [undefined, "", "curta"]) {
      if (senha === undefined) delete process.env.RESULTADOS_SENHA;
      else process.env.RESULTADOS_SENHA = senha;
      expect((await pedir(senha ?? "")).status).toBe(503);
      expect(sessao(comCookie(valida)).status).toBe(503);
      expect(temSessao(comCookie(valida))).toBe(false);
    }
  });

  it("trava o IP depois de oito erros, mesmo com a senha certa, sem afetar outros", async () => {
    for (let i = 0; i < 8; i++) expect((await pedir("errada", { ip: "10.9.9.9" })).status).toBe(401);
    const travado = await pedir(SENHA, { ip: "10.9.9.9" });
    expect(travado.status).toBe(429);
    expect(Number(travado.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await pedir(SENHA)).status).toBe(200);
  });
});

describe("sessão", () => {
  it("recusa cookie ausente, adulterado, vencido ou de senha antiga", () => {
    const agora = Date.now();
    const token = criarToken(SENHA, agora);
    const [expira, assinatura] = token.split(".");
    expect(tokenValido(token, SENHA, agora)).toBe(true);
    expect(tokenValido(token, SENHA, agora + DURACAO_S * 1000)).toBe(false);
    expect(tokenValido(token, "outra-senha-qualquer", agora)).toBe(false);
    for (const ruim of [undefined, "", "abc", `${Number(expira) + 1}.${assinatura}`, `${expira}.`, `${token}.x`]) {
      expect(tokenValido(ruim, SENHA, agora)).toBe(false);
    }
    expect(temSessao(comCookie())).toBe(false);
  });

  it("sair apaga o cookie", () => {
    expect(sair().headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
