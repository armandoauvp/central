import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/components/AppProviders";
import ResultadosPage from "@/pages/ResultadosPage";
import { formatar, semServidor } from "@/lib/resultados";
import { empacotar } from "@/components/resultados/bolhas";
import { resultadosFicticios } from "./resultados-ficticios";

const json = (status: number, corpo: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(corpo), { status, headers });

const abrir = (respostas: Record<string, () => Response>) => {
  vi.stubGlobal("fetch", vi.fn(async (url: string) => respostas[url]()));
  return render(
    <AppProviders>
      <MemoryRouter>
        <ResultadosPage />
      </MemoryRouter>
    </AppProviders>,
  );
};

const digitar = async (senha: string) => {
  fireEvent.change(await screen.findByLabelText("Senha de acesso"), { target: { value: senha } });
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
};

afterEach(() => vi.unstubAllGlobals());

describe("página de resultados", () => {
  it("pede a senha, avisa quando está errada e abre quando está certa", async () => {
    let certa = false;
    abrir({
      "/api/resultados/sessao": () => json(200, { autenticado: false }),
      "/api/resultados/entrar": () => (certa ? json(200, {}) : json(401, {})),
      "/api/resultados/dados": () => json(404, { erro: "sem_dados" }),
    });
    await digitar("errada");
    expect(await screen.findByRole("alert")).toHaveTextContent("Senha incorreta");
    expect(screen.queryByText("Nenhum resultado publicado ainda")).toBeNull();
    certa = true;
    await digitar("certa");
    expect(await screen.findByText("Nenhum resultado publicado ainda")).toBeInTheDocument();
  });

  it("informa o tempo de espera depois de muitas tentativas", async () => {
    abrir({
      "/api/resultados/sessao": () => json(200, { autenticado: false }),
      "/api/resultados/entrar": () => json(429, {}, { "Retry-After": "850" }),
    });
    await digitar("errada");
    expect(await screen.findByRole("alert")).toHaveTextContent("15 minutos");
  });

  it("não abre quando o servidor falha ou não tem senha", async () => {
    const { unmount } = abrir({ "/api/resultados/sessao": () => json(500, {}) });
    expect(await screen.findByText("Não foi possível conferir seu acesso")).toBeInTheDocument();
    unmount();
    abrir({ "/api/resultados/sessao": () => json(503, {}) });
    expect(await screen.findByText("Área ainda fechada")).toBeInTheDocument();
  });

  it("mascara a página no Clarity", async () => {
    const { container } = abrir({ "/api/resultados/sessao": () => json(200, { autenticado: false }) });
    await screen.findByLabelText("Senha de acesso");
    expect(container.querySelector("[data-clarity-mask='true']")).not.toBeNull();
  });

  it("reconhece o GitHub Pages, onde não há servidor", () => {
    expect(semServidor("armandoauvp.github.io")).toBe(true);
    expect(semServidor("central-produtos.vercel.app")).toBe(false);
  });

  const aberta = (dados: () => Response) =>
    abrir({ "/api/resultados/sessao": () => json(200, { autenticado: true }), "/api/resultados/dados": dados });

  it("lista os produtos, abre um deles e volta", async () => {
    aberta(() => json(200, resultadosFicticios));
    expect(await screen.findByRole("heading", { name: "Grupo B" })).toBeInTheDocument();
    const lista = within(screen.getByRole("region", { name: "Grupo A" }));
    fireEvent.click(lista.getByRole("button", { name: /Produto Exemplo/ }));
    expect(screen.getByRole("heading", { name: "Produto Exemplo" })).toHaveFocus();
    expect(screen.getByText("Janeiro. Fonte: teste")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Quem já atuou" })).toBeInTheDocument();
    expect(screen.getByText("Design (2025)")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Todos os produtos" }));
    expect(screen.getByRole("region", { name: "Grupo B" })).toHaveTextContent("Encerrado");
  });

  it("troca o número em foco, a forma do gráfico e a conta de cada uma", async () => {
    aberta(() => json(200, resultadosFicticios));
    fireEvent.mouseDown(await screen.findByRole("tab", { name: "Mês a mês" }));
    const grafico = within(await screen.findByRole("figure"));
    expect(grafico.getByText("+50% sobre Jan")).toBeInTheDocument();
    fireEvent.click(grafico.getByRole("button", { name: "Mar: 3, mês incompleto" }));
    expect(grafico.getByText("Mês incompleto")).toBeInTheDocument();
    fireEvent.click(grafico.getByRole("button", { name: "Acumulado" }));
    expect(grafico.getByText("Total até Mar")).toBeInTheDocument();
    expect(grafico.getByRole("button", { name: "Mar: 13, mês incompleto" })).toBeInTheDocument();
  });

  it("compara produtos na mesma medida e mostra onde cada pessoa atua", async () => {
    aberta(() => json(200, resultadosFicticios));
    const comparacao = within(await screen.findByRole("region", { name: "Comparação entre produtos" }));
    fireEvent.click(comparacao.getByRole("button", { name: /Produto Encerrado.*400/ }));
    expect(comparacao.getByText("2025. Fonte: teste")).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Pessoas" }));
    fireEvent.click(await screen.findByRole("button", { name: /Fulana/ }));
    expect(screen.getByRole("button", { name: /Produto Encerrado.*Apoio.*Já atuou/ })).toBeInTheDocument();
  });

  it("busca nos números sem ligar para acento e maiúscula", async () => {
    aberta(() => json(200, resultadosFicticios));
    fireEvent.mouseDown(await screen.findByRole("tab", { name: "Todos os números" }));
    fireEvent.change(await screen.findByRole("searchbox"), { target: { value: "LÊADS" } });
    expect(screen.getByRole("status")).toHaveTextContent("1 número");
  });

  it("desenha bolhas sem sobrepor, com área proporcional e dentro do espaço", () => {
    const valores = [5000, 900, 700, 300, 120, 60, 20, 5];
    const c = empacotar(valores, 600, 440);
    c.forEach((a, i) => {
      expect(a.r ** 2 / c[0].r ** 2).toBeCloseTo(valores[i] / valores[0], 6);
      expect(a.x - a.r).toBeGreaterThanOrEqual(-0.01);
      expect(a.x + a.r).toBeLessThanOrEqual(600.01);
      expect(a.y - a.r).toBeGreaterThanOrEqual(-0.01);
      expect(a.y + a.r).toBeLessThanOrEqual(440.01);
      c.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.r + b.r - 0.01));
    });
  });

  it("mostra onde está o erro do arquivo e volta à senha se a sessão acabar", async () => {
    const { unmount } = aberta(() => json(422, { problemas: ["produtos.0.valor: inválido"] }));
    expect(await screen.findByText("produtos.0.valor: inválido")).toBeInTheDocument();
    unmount();
    aberta(() => json(401, {}));
    expect(await screen.findByLabelText("Senha de acesso")).toBeInTheDocument();
  });

  it("escreve os números no formato brasileiro", () => {
    expect(formatar(1234.5, "moeda")).toBe("R$\u00a01.234,50");
    expect(formatar(1000, "moeda")).toBe("R$\u00a01.000");
    expect(formatar(22, "percentual")).toBe("22%");
    expect(formatar(94.9, "nota")).toBe("94,9");
  });
});
