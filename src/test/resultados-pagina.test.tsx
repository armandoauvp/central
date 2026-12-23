import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppProviders } from "@/components/AppProviders";
import ResultadosPage from "@/pages/ResultadosPage";
import { semServidor } from "@/lib/resultados";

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
});
