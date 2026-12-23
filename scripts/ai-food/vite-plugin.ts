import type { Plugin } from "vite";
import { arquivosPublicos } from "../../src/lib/ai-food/gerador";
import { extrairCatalogo } from "./extrair-catalogo";

const ID = "virtual:ai-food/catalogo";
const RESOLVIDO = `\0${ID}`;

/**
 * AI-Food: lê o código dos componentes direto do Design System e entrega
 *  - o módulo virtual:ai-food/catalogo, usado pela página (carregado sob demanda);
 *  - os arquivos ai-food/capital.md, ai-food/escola.md, um .md por componente e
 *    o llms.txt, para Claude Code, Cursor e afins lerem pelo endereço.
 *
 * Como tudo sai do código no build, publicar o site já atualiza os prompts.
 */
export function aiFood(): Plugin {
  let raiz = "";
  let base = "/";
  let guardado: ReturnType<typeof extrairCatalogo> | null = null;
  const catalogo = () => (guardado ??= extrairCatalogo(raiz));

  return {
    name: "auvp-ai-food",
    configResolved(config) {
      raiz = config.root;
      base = config.base;
    },
    resolveId: (id) => (id === ID ? RESOLVIDO : undefined),
    load(id) {
      if (id !== RESOLVIDO) return;
      const { componentes, arquivos } = catalogo();
      arquivos.forEach((a) => this.addWatchFile(a));
      return `export default ${JSON.stringify(componentes)};`;
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(arquivosPublicos(catalogo().componentes))) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
    configureServer(server) {
      server.watcher.on("change", () => {
        guardado = null;
      });
      server.middlewares.use((req, res, next) => {
        const caminho = decodeURIComponent((req.url ?? "").split("?")[0]).replace(base, "").replace(/^\//, "");
        if (!/^(ai-food\/.+\.md|llms\.txt)$/.test(caminho)) return next();
        const texto = arquivosPublicos(catalogo().componentes)[caminho];
        if (texto === undefined) return next();
        res.setHeader("Content-Type", `text/${caminho.endsWith(".md") ? "markdown" : "plain"}; charset=utf-8`);
        res.end(texto);
      });
    },
  };
}
