import { z } from "zod";

/**
 * Formato do resultados.json, que vive no armazenamento privado da Vercel.
 * Só o formato é público: nenhum número entra neste repositório.
 */

const texto = z.string().trim().min(1).max(400);
const data = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "use AAAA-MM-DD");
const formato = z.enum(["moeda", "inteiro", "percentual", "nota"]);

/** Só entram na mesma comparação números que medem a mesma coisa. */
const medida = z.enum(["vendas", "leads", "uso"]);

const indicador = z
  .object({
    rotulo: texto,
    valor: z.number().finite(),
    formato,
    /** Texto antes do número, como "pelo menos". */
    prefixo: texto.optional(),
    detalhe: texto.optional(),
    periodo: texto,
    fonte: texto,
    /** Número que representa o produto na lista. */
    destaque: z.boolean().optional(),
    /** Medida em que este número é comparado com o dos outros produtos. */
    comparar: medida.optional(),
  })
  .strict();

const serie = z
  .object({
    titulo: texto,
    formato,
    fonte: texto,
    /** "categorias" não tem ordem no tempo: não ganha linha, acumulado nem variação. */
    tipo: z.enum(["mensal", "categorias"]),
    pontos: z
      .array(
        z
          .object({
            rotulo: texto,
            valor: z.number().finite().nonnegative(),
            /** Mês incompleto: a tela não calcula variação sobre ele. */
            parcial: z.boolean().optional(),
          })
          .strict(),
      )
      .min(2)
      .max(36),
  })
  .strict();

const pessoa = z
  .object({
    nome: texto,
    /** Id em src/data/time.ts, para usar a foto. Sem ele, aparecem as iniciais. */
    time: z.string().regex(/^[a-z]+$/).optional(),
    papel: texto,
    situacao: z.enum(["atua", "atuou"]),
    periodo: texto.optional(),
  })
  .strict();

const produto = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/, "use letras minúsculas, números e hífen"),
    nome: texto,
    grupo: texto,
    situacao: z.enum(["ativo", "em-construcao", "encerrado"]),
    resumo: texto,
    indicadores: z.array(indicador).max(24),
    series: z.array(serie).max(6).optional(),
    entregas: z.array(texto).max(20).optional(),
    pessoas: z.array(pessoa).max(30),
  })
  .strict();

export const esquemaResultados = z
  .object({ ano: z.number().int(), atualizadoEm: data, produtos: z.array(produto).min(1).max(60) })
  .strict()
  .superRefine(({ produtos }, contexto) => {
    const vistos = new Set<string>();
    produtos.forEach((p, i) => {
      if (vistos.has(p.slug)) contexto.addIssue({ code: "custom", path: ["produtos", i, "slug"], message: "slug repetido" });
      vistos.add(p.slug);
    });
  });

/**
 * Resumo que cada dashboard da Escola entrega em /api/resumo. Só agregados.
 * Campo fora desta lista é descartado aqui e não chega ao navegador.
 */
export const esquemaResumo = z.object({
  atualizadoEm: z.string().datetime({ offset: true }),
  indicadores: z.array(z.object({ rotulo: texto, valor: z.number().finite(), formato, detalhe: texto.optional() })).max(12),
  series: z
    .array(
      z.object({
        titulo: texto,
        formato,
        pontos: z.array(z.object({ rotulo: texto, valor: z.number().finite() })).max(80),
      }),
    )
    .max(6)
    .optional(),
});

export type Resultados = z.infer<typeof esquemaResultados>;
export type Produto = Resultados["produtos"][number];
export type Indicador = Produto["indicadores"][number];
export type Pessoa = Produto["pessoas"][number];
export type Medida = z.infer<typeof medida>;
export type Formato = z.infer<typeof formato>;
export type ResumoDashboard = z.infer<typeof esquemaResumo>;

export interface Dashboard {
  id: "csat" | "nps";
  nome: string;
  descricao: string;
  /** Endereço do dashboard completo, que tem login próprio. */
  endereco: string | null;
  estado: "ligado" | "nao-ligado" | "indisponivel";
  resumo: ResumoDashboard | null;
}

/** Diz onde está o erro do arquivo, sem repetir o valor que veio nele. */
export const problemasDe = (erro: z.ZodError) =>
  erro.issues.slice(0, 10).map((i) => `${i.path.join(".") || "arquivo"}: ${i.message}`);
