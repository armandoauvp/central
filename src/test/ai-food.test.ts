/**
 * AI-Food: um prompt nunca pode carregar a outra marca.
 * Foi essa mistura que fazia a IA entregar verde da Capital com dourado da Escola.
 */
import { describe, expect, it } from "vitest";
import catalogo from "virtual:ai-food/catalogo";
import { aiFoodFichas } from "@/data/aiFoodFichas";
import { sections } from "@/data/designSystemSections";
import { conferir, pedidoDeCorrecao } from "@/lib/ai-food/conferidor";
import { arquivosPublicos, promptComponente, promptProjeto } from "@/lib/ai-food/gerador";
import { TIPOS_POR_MARCA } from "@/lib/ai-food/regras";
import { cssTokens } from "@/lib/ai-food/tokens";
import type { Marca } from "@/lib/ai-food/tipos";

const MARCAS: Marca[] = ["capital", "escola"];

/** Palavras, nomes e valores que só existem na outra marca. */
const DA_OUTRA: Record<Marca, RegExp> = {
  capital: /escola|amarel|dourad|gold|yellow|amber|\b42[ _]+8\d%|#efb[ef]4|#f0c05|#f0bf4/i,
  escola: /AUVP Capital|AUVP%20CAPITAL|\bLP da Capital|verde|green|emerald|155[ ,_]+93%|#0236|#5a87|#15473|#0b290/i,
};
/** Tons da Tag são nomes da API, não cor de marca. */
const LIVRE = /<Tag tone="(green|amber)">/;

const vazamentos = (texto: string, marca: Marca) => texto.split("\n").filter((l) => DA_OUTRA[marca].test(l) && !LIVRE.test(l));

describe("AI-Food: uma marca por prompt", () => {
  it("lê os componentes do Design System", () => {
    expect(catalogo.length).toBeGreaterThanOrEqual(100);
    expect(catalogo.filter((c) => !c.react && !c.html)).toEqual([]);
  });

  describe.each(MARCAS)("%s", (marca) => {
    it("prompt de cada componente", () => {
      for (const c of catalogo) {
        const texto = promptComponente({ marca, componentes: [c] });
        expect(vazamentos(texto, marca), c.titulo).toEqual([]);
        expect(conferir(texto, marca).filter((a) => a.nivel === "erro"), c.titulo).toEqual([]);
      }
    });

    it("prompt do Montador em todas as combinações", () => {
      for (const tipo of TIPOS_POR_MARCA[marca]) {
        for (const tema of ["claro", "escuro", "ambos"] as const) {
          for (const formato of ["html", "react"] as const) {
            const texto = promptProjeto({ marca, tipo, tema, formato, componentes: catalogo.slice(0, 12) });
            expect(vazamentos(texto, marca), `${tipo}/${tema}/${formato}`).toEqual([]);
          }
        }
      }
    });

    it("arquivos públicos, com todos os links apontando para arquivo que existe", () => {
      const arquivos = arquivosPublicos(catalogo);
      const principal = arquivos[`ai-food/${marca}.md`];
      for (const [nome, texto] of Object.entries(arquivos)) {
        if (nome.startsWith(`ai-food/${marca}`)) expect(vazamentos(texto, marca), nome).toEqual([]);
      }
      const links = [...principal.matchAll(/\]\(\.\/([^)]+)\)/g)].map((m) => `ai-food/${m[1]}`);
      expect(links.length).toBeGreaterThan(40);
      expect(links.filter((l) => !(l in arquivos))).toEqual([]);
    });
  });

  it("todo token usado no prompt de componente tem valor definido nele", () => {
    for (const marca of MARCAS) {
      for (const c of catalogo) {
        const texto = promptComponente({ marca, componentes: [c] });
        const usados = [...texto.matchAll(/hsl\(var\((--[\w-]*\w)\)/g)].map((m) => m[1]);
        const faltando = [...new Set(usados)].filter((t) => !texto.includes(`${t}:`) && !/-N$/.test(t));
        expect(faltando, `${marca} · ${c.titulo}`).toEqual([]);
      }
    }
  });

  it("na Escola, dourado puro não vira cor de texto fora do player", () => {
    const comoTexto = /[;{\s"']color\s*:\s*["']?hsl\(var\(--(primary|accent|brand)\)\)|(?<![\w-])text-(primary|accent|brand)(?![\w-])/;
    for (const c of catalogo.filter((x) => x.secao !== "plat-player")) {
      const codigo = promptComponente({ marca: "escola", componentes: [c] }).match(/```(tsx|html)\n[\s\S]*?```/g) ?? [];
      expect(codigo.join("\n").split("\n").filter((l) => comoTexto.test(l)), c.titulo).toEqual([]);
    }
  });

  it("só leva o tema pedido", () => {
    expect(cssTokens("capital", "claro")).not.toContain(".dark");
    expect(cssTokens("capital", "ambos")).toContain(".dark");
  });
});

describe("AI-Food: fichas", () => {
  const comExemplo = new Set(catalogo.map((c) => c.secao));

  it("toda seção com componente tem ficha completa", () => {
    for (const id of comExemplo) {
      const f = aiFoodFichas[id];
      expect(f, id).toBeDefined();
      expect(f.comportamento.length, id).toBeGreaterThan(0);
      expect(f.estados.length, id).toBeGreaterThan(0);
      expect(f.evitar.length, id).toBeGreaterThan(0);
    }
  });

  it("não sobra ficha de seção que saiu do Design System", () => {
    const ids = new Set(sections.map((s) => s.id));
    expect(Object.keys(aiFoodFichas).filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe("Conferidor", () => {
  const tipos = (codigo: string, marca: Marca) => conferir(codigo, marca).map((a) => `${a.nivel}:${a.tipo}`);

  it("acusa a cor de uma marca no projeto da outra, em qualquer notação", () => {
    for (const cor of ["#023619", "#023620", "rgb(2, 54, 25)", "hsl(155 93% 11%)", "#5A8770"]) {
      expect(tipos(`a { color: ${cor}; }`, "escola"), cor).toContain("erro:outra-marca");
      expect(tipos(`a { color: ${cor}; }`, "capital"), cor).toEqual([]);
    }
    for (const cor of ["#EFBF4E", "#EFBE4F", "rgba(240,192,81,.5)", "hsl(42, 84%, 63%)"]) {
      expect(tipos(`a { color: ${cor}; }`, "capital"), cor).toContain("erro:outra-marca");
      expect(tipos(`a { color: ${cor}; }`, "escola"), cor).toEqual([]);
    }
  });

  it("acusa token redeclarado com o valor da outra marca", () => {
    expect(tipos(":root { --primary: 42 84% 63%; }", "capital")).toContain("erro:outra-marca");
  });

  it("aceita neutros, tokens, âncoras e a cor do WhatsApp", () => {
    const codigo = `<a href="#faq" style="color:#fff;background:hsl(var(--primary))">x &#123;</a><i style="background:#25D366;border:1px solid #ddd;color:#6b7280"></i>`;
    for (const marca of MARCAS) expect(tipos(codigo, marca)).toEqual([]);
  });

  it("acusa classe do Tailwind e fonte de fora", () => {
    expect(tipos('<b className="hover:bg-emerald-600">', "escola")).toEqual(["erro:outra-marca"]);
    expect(tipos('<b className="text-amber-500">', "capital")).toEqual(["erro:outra-marca"]);
    expect(tipos("p { font-family: 'Inter', sans-serif; }", "capital")).toEqual(["erro:fonte"]);
    expect(tipos("p { font-family: 'Anek Latin', sans-serif; }", "capital")).toEqual([]);
  });

  it("cobra aviso dos ETFs e UTM", () => {
    expect(tipos("<p>Conheça o AUPO11</p>", "capital")).toEqual(["erro:transparencia"]);
    expect(tipos("<p>AUPO11</p><p><b>Aviso de transparência:</b> A AUVP recebe...</p>", "capital")).toEqual([]);
    expect(tipos('<a href="https://pay.exemplo.com/checkout">Comprar</a>', "escola")).toEqual(["aviso:utm"]);
  });

  it("junta repetições e devolve um pedido que não cita a outra marca", () => {
    const achados = conferir("a{color:#023619}\nb{color:#023619}", "escola");
    expect(achados).toHaveLength(1);
    expect(achados[0].linhas).toEqual([1, 2]);
    expect(pedidoDeCorrecao(achados, "escola")).not.toMatch(/capital/i);
  });
});
