import fs from "fs";
import path from "path";
import { loadEnv, type Plugin } from "vite";

/**
 * Serve as funções de api/ no `npm run dev`, do jeito que a Vercel faz em
 * produção. Só existe no servidor de desenvolvimento.
 */
export function apiLocal(): Plugin {
  return {
    name: "auvp-api-local",
    apply: "serve",
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, "RESULTADOS_");
      for (const [nome, valor] of Object.entries(env)) process.env[nome] ??= valor;

      server.middlewares.use(async (req, res, next) => {
        const caminho = (req.originalUrl ?? req.url ?? "").split("?")[0];
        // Letras, números e hífen: pastas com "_" (internas) e ".." ficam de fora.
        if (!/^\/api(\/[a-z0-9-]+)+$/.test(caminho)) return next();
        const arquivo = path.join(server.config.root, `${caminho}.ts`);
        if (!fs.existsSync(arquivo)) {
          res.statusCode = 404;
          return res.end();
        }
        try {
          const modulo = await server.ssrLoadModule(arquivo);
          const metodo = modulo[req.method ?? "GET"];
          if (typeof metodo !== "function") {
            res.statusCode = 405;
            return res.end();
          }
          const partes: Buffer[] = [];
          for await (const parte of req) partes.push(parte as Buffer);
          const cabecalhos = new Headers();
          for (const [nome, valor] of Object.entries(req.headers)) {
            if (typeof valor === "string") cabecalhos.set(nome, valor);
          }
          const temCorpo = req.method !== "GET" && req.method !== "HEAD";
          const resposta: Response = await metodo(
            new Request(`http://${req.headers.host}${req.originalUrl}`, {
              method: req.method,
              headers: cabecalhos,
              body: temCorpo ? Buffer.concat(partes) : undefined,
            }),
          );
          res.statusCode = resposta.status;
          resposta.headers.forEach((valor, nome) => res.setHeader(nome, valor));
          res.end(Buffer.from(await resposta.arrayBuffer()));
        } catch (erro) {
          next(erro);
        }
      });
    },
  };
}
