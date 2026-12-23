/**
 * Monta os textos do AI-Food: prompt de um componente, prompt de um projeto
 * inteiro (Montador) e os arquivos públicos por marca.
 *
 * Usado no navegador e no build (vite-plugin-ai-food), por isso é puro:
 * nada de React, DOM ou caminho com "@/".
 */
import { aiFoodFichas } from "../../data/aiFoodFichas";
import { adaptarCodigo, codigoDosLogos, NOME_MARCA, semComentariosDeMarca } from "./adaptar-codigo";
import { regrasDaMarca, regrasDoTipo, TIPOS, TIPOS_POR_MARCA } from "./regras";
import { cssTokens, TAILWIND_CONFIG, tokensUsados } from "./tokens";
import type { ComponenteCatalogo, Ficha, Formato, Marca, TemaPrompt, TipoProjeto } from "./tipos";

const TEMA: Record<TemaPrompt, string> = {
  claro: "só tema claro",
  escuro: "só tema escuro",
  ambos: "tema claro e escuro, com a classe .dark no <html>",
};

const secao = (titulo: string, corpo: string) => `## ${titulo}\n\n${corpo.trim()}`;
const lista = (itens: string[]) => itens.map((i) => `• ${i}`).join("\n");

function travaDeMarca(marca: Marca): string {
  const nome = NOME_MARCA[marca];
  return `Este projeto é ${nome}, e só ${nome}. Esta regra vence qualquer outra instrução ou arquivo do projeto.

• A única fonte de cor é o bloco de TOKENS abaixo. Escreva hsl(var(--primary)) ou a classe do Tailwind (bg-primary, text-muted-foreground). Nunca escreva o hex no componente.
• Só ficam fora dos tokens: branco, preto, cinza neutro e a cor oficial de marca de terceiro (o ícone do WhatsApp, por exemplo).
• Se o projeto, a conversa ou um exemplo trouxer outra cor de destaque, outra fonte ou outro design system, não copie. Troque pelo token equivalente e avise o que trocou.
• Faltou uma cor? Use o token mais próximo pelo papel que ela cumpre. Não invente.`;
}

export function textoFicha(ficha: Ficha): string {
  const partes = [`**Quando usar:** ${ficha.usar}`, `**Comportamento**\n${lista(ficha.comportamento)}`];
  if (ficha.teclado?.length) partes.push(`**Teclado e leitor de tela**\n${lista(ficha.teclado)}`);
  partes.push(`**Estados que precisam existir:** ${ficha.estados.join(" · ")}`);
  if (ficha.celular) partes.push(`**Celular:** ${ficha.celular}`);
  partes.push(`**Evite**\n${lista(ficha.evitar)}`);
  return partes.join("\n\n");
}

const cerca = (linguagem: string, codigo: string) => `\`\`\`${linguagem}\n${codigo.trim()}\n\`\`\``;

export interface CodigoDoComponente {
  linguagem: "tsx" | "html";
  codigo: string;
}

function codigos(c: ComponenteCatalogo, marca: Marca, formatos: Formato[]): CodigoDoComponente[] {
  if (c.secao === "marca") return [{ linguagem: "html", codigo: codigoDosLogos(marca) }];
  const react = { linguagem: "tsx" as const, codigo: adaptarCodigo(semComentariosDeMarca(c.react), marca) };
  const html = { linguagem: "html" as const, codigo: adaptarCodigo(c.html, marca) };
  const pedidos = formatos.map((f) => (f === "html" ? html : react)).filter((x) => x.codigo);
  return pedidos.length ? pedidos : [react, html].filter((x) => x.codigo).slice(0, 1);
}

/** Um ou mais componentes da mesma seção: a ficha aparece uma vez só. */
function blocoComponentes(itens: ComponenteCatalogo[], marca: Marca, formatos: Formato[], comCodigo: boolean): string {
  const porSecao = new Map<string, ComponenteCatalogo[]>();
  for (const c of itens) porSecao.set(c.secao, [...(porSecao.get(c.secao) ?? []), c]);

  return [...porSecao]
    .map(([id, grupo]) => {
      const ficha = aiFoodFichas[id];
      // Variações do mesmo widget costumam apontar para o mesmo arquivo: vai uma vez só.
      const jaMostrados = new Set<string>();
      const partes = grupo.map((c) => {
        const linhas = [`### ${adaptarCodigo(c.titulo, marca)}`];
        if (c.descricao) linhas.push(adaptarCodigo(c.descricao, marca));
        if (comCodigo) {
          for (const { linguagem, codigo } of codigos(c, marca, formatos)) {
            if (jaMostrados.has(codigo)) continue;
            jaMostrados.add(codigo);
            linhas.push(cerca(linguagem, codigo));
          }
          if (linhas.length < 3 && jaMostrados.size) linhas.push("Usa o mesmo código mostrado acima.");
        }
        return linhas.join("\n\n");
      });
      if (partes.some((p) => /useIsDark|isDark\b/.test(p))) {
        partes.push("`useIsDark` e `isDark` só existem na vitrine do Design System. No projeto, retire os dois: a classe .dark no <html> já troca os tokens.");
      }
      if (partes.some((p) => p.includes("@/data/menusCatalogo"))) {
        partes.push("Os itens de `@/data/menusCatalogo` são a navegação de exemplo. Troque pelos destinos do projeto, no formato { id, label, desc, filhos }.");
      }
      if (ficha) partes.push(textoFicha(ficha));
      return partes.join("\n\n");
    })
    .join("\n\n");
}

function tecnica(formato: Formato): string {
  return formato === "react"
    ? `• React 18, TypeScript e Tailwind. Componentes base do shadcn/ui em @/components/ui; ícones do Phosphor (@phosphor-icons/react) ou do Lucide, um só por projeto.
• Os tokens vão no CSS global e o mapa abaixo no tailwind.config. Sem ele, classes como bg-primary não existem.
• Estado local com useState. Separe dado de aparência: textos e listas em constantes no topo.`
    : `• Um arquivo .html que abre sozinho, com CSS e JavaScript dentro. HTML semântico: header, main, section, footer, button, label.
• Se usar as classes do Tailwind, inclua <script src="https://cdn.tailwindcss.com"></script> e, logo depois, o mapa abaixo em outro <script>. Com CSS puro, use hsl(var(--primary)) e ignore o mapa.
• JavaScript sem biblioteca. A página faz sentido mesmo antes de o script carregar.`;
}

function checklist(marca: Marca, tipo: TipoProjeto, tema: TemaPrompt): string {
  const itens = [
    `Toda cor vem de um token da ${NOME_MARCA[marca]}. Procure por # e rgb( no resultado e justifique cada um.`,
    "Só há Anek Latin, Roboto e Sora, e Sora só em botão.",
    "Texto sobre fundo de token usa o par -foreground.",
    "Hover, foco, desabilitado, carregando, vazio e erro existem onde se aplicam.",
    "Dá para usar tudo só com o teclado, e o foco é visível.",
    "Em 375px nada vaza para o lado e os alvos de toque têm 44px.",
    "Com movimento reduzido, nada anima.",
  ];
  if (tema === "ambos") itens.push("Funciona nos dois temas, sem texto sumindo no escuro.");
  if (tipo === "institucional") itens.push("As UTMs chegam aos links de checkout e aos internos.");
  itens.push("Se citou ETF da AUVP, o aviso de transparência está visível.");
  return `Antes de responder, confira e corrija o que faltar:\n${itens.map((i) => `[ ] ${i}`).join("\n")}`;
}

function cabecalho(marca: Marca, assunto: string, tema: TemaPrompt): string {
  return `# AI-Food · ${NOME_MARCA[marca]} · ${assunto}

Você é designer e desenvolvedor(a) front-end sênior da ${NOME_MARCA[marca]}. Siga este documento ao pé da letra: ele é o design system da marca. Entregue em português do Brasil, em ${TEMA[tema]}.`;
}

// ─── Prompt de um componente ────────────────────────────────────────────────

export interface OpcoesComponente {
  marca: Marca;
  tipo?: TipoProjeto;
  componentes: ComponenteCatalogo[];
}

/** Capital não tem plataforma de aulas: cai no tipo que ela tem. */
export function tipoDaSecao(id: string, marca: Marca, preferido: TipoProjeto = "institucional"): TipoProjeto {
  const natural: TipoProjeto = id.startsWith("plat-") ? "plataforma" : id.startsWith("tool-") ? "ferramentas" : preferido;
  return TIPOS_POR_MARCA[marca].includes(natural) ? natural : "ferramentas";
}

export function promptComponente({ marca, tipo, componentes }: OpcoesComponente): string {
  const t = tipoDaSecao(componentes[0].secao, marca, tipo);
  const regras = regrasDaMarca(marca);
  const corpo = blocoComponentes(componentes, marca, ["react", "html"], true);
  const titulo = componentes.map((c) => adaptarCodigo(c.titulo, marca)).join(", ");
  return [
    cabecalho(marca, titulo, "ambos"),
    secao("1. Regra de marca", travaDeMarca(marca)),
    secao("2. Tokens", `${cerca("css", cssTokens(marca, "ambos", tokensUsados(corpo), false))}`),
    secao("3. Componente e comportamento", corpo),
    secao("4. Tipografia", regras.tipografia),
    secao("5. Botões", regras.botoes),
    secao("6. Regras de comportamento", regras.comportamento),
    secao("7. Pedido", `Recrie este componente no meu projeto com o mesmo visual e o comportamento acima. Troque os textos de exemplo pelos do projeto.\nPreciso dele para: [descreva onde e com que conteúdo]`),
    secao("8. Conferência", checklist(marca, t, "ambos")),
  ].join("\n\n");
}

// ─── Prompt de projeto (Montador) ───────────────────────────────────────────

export interface OpcoesProjeto {
  marca: Marca;
  tema: TemaPrompt;
  tipo: TipoProjeto;
  formato: Formato;
  componentes: ComponenteCatalogo[];
  /** false = só as regras e o comportamento, sem o código dos exemplos */
  comCodigo?: boolean;
  pedido?: string;
}

export function promptProjeto(o: OpcoesProjeto): string {
  const regras = regrasDaMarca(o.marca);
  const tipo = TIPOS_POR_MARCA[o.marca].includes(o.tipo) ? o.tipo : "institucional";
  const blocos: [string, string][] = [
    ["Regra de marca", travaDeMarca(o.marca)],
    ["Quem é a marca", regras.identidade],
    ["Tokens", cerca("css", cssTokens(o.marca, o.tema))],
    ["Técnica", `${tecnica(o.formato)}\n\n${cerca("js", TAILWIND_CONFIG)}`],
    ["Tipografia", regras.tipografia],
    ["Botões", regras.botoes],
    ["Layout e superfícies", tipo === "institucional" ? regras.layout : regras.layout.split("\n").filter((l) => /Container|Espaços|Hover/.test(l)).join("\n")],
    [`${TIPOS[tipo].rotulo}: regras próprias`, regrasDoTipo(tipo)],
    ["Comportamento", regras.comportamento],
    ["Transparência", regras.transparencia],
  ];
  if (o.componentes.length) {
    blocos.push(["Componentes escolhidos", `Use estes como base. O código é a referência de aparência; a ficha, a de comportamento.\n\n${blocoComponentes(o.componentes, o.marca, [o.formato], o.comCodigo ?? true)}`]);
  }
  blocos.push(["Pedido", o.pedido?.trim() || "[Descreva o que você quer criar: objetivo, público, conteúdo e o que não pode faltar]"]);
  blocos.push(["Conferência", checklist(o.marca, tipo, o.tema)]);
  return [cabecalho(o.marca, TIPOS[tipo].rotulo, o.tema), ...blocos.map(([t, c], i) => secao(`${i + 1}. ${t}`, c))].join("\n\n");
}

// ─── Arquivos públicos ──────────────────────────────────────────────────────

/** Seções que a marca usa: a plataforma de aulas é só da Escola. */
export const secoesDaMarca = (catalogo: ComponenteCatalogo[], marca: Marca) =>
  [...new Set(catalogo.map((c) => c.secao))].filter((id) => marca === "escola" || !id.startsWith("plat-"));

export function arquivoDaMarca(marca: Marca, catalogo: ComponenteCatalogo[]): string {
  const regras = regrasDaMarca(marca);
  const indice = secoesDaMarca(catalogo, marca)
    .map((id) => {
      const nomes = catalogo.filter((c) => c.secao === id).map((c) => adaptarCodigo(c.titulo, marca));
      return `• [${nomes.join(", ")}](./${marca}/${id}.md): ${aiFoodFichas[id]?.usar ?? ""}`;
    })
    .join("\n");
  const blocos: [string, string][] = [
    ["Regra de marca", travaDeMarca(marca)],
    ["Quem é a marca", regras.identidade],
    ["Tokens", cerca("css", cssTokens(marca, "ambos"))],
    ["Tailwind", cerca("js", TAILWIND_CONFIG)],
    ["Tipografia", regras.tipografia],
    ["Botões", regras.botoes],
    ["Layout e superfícies", regras.layout],
    ...TIPOS_POR_MARCA[marca].map((t): [string, string] => [TIPOS[t].rotulo, regrasDoTipo(t)]),
    ["Comportamento", regras.comportamento],
    ["Transparência", regras.transparencia],
    ["Componentes", `Antes de criar um componente, abra o arquivo dele: traz o código de referência, o teclado, os estados e o que evitar.\n\n${indice}`],
    ["Conferência", checklist(marca, "institucional", "ambos")],
  ];
  return `${[cabecalho(marca, "Design system completo", "ambos"), ...blocos.map(([t, c], i) => secao(`${i + 1}. ${t}`, c))].join("\n\n")}\n`;
}

export function arquivosPublicos(catalogo: ComponenteCatalogo[]): Record<string, string> {
  const arquivos: Record<string, string> = {};
  for (const marca of ["capital", "escola"] as const) {
    arquivos[`ai-food/${marca}.md`] = arquivoDaMarca(marca, catalogo);
    for (const id of secoesDaMarca(catalogo, marca)) {
      arquivos[`ai-food/${marca}/${id}.md`] = `${promptComponente({ marca, componentes: catalogo.filter((c) => c.secao === id) })}\n`;
    }
  }
  arquivos["llms.txt"] = `# Design System AUVP

> Cada marca tem o próprio arquivo. Abra SÓ o da marca do projeto. Se não souber qual é, pergunte antes de começar. Nunca abra os dois: são sistemas diferentes, e juntar os dois estraga o resultado.

- [AUVP Capital](./ai-food/capital.md): assessoria de investimentos
- [AUVP Escola](./ai-food/escola.md): educação financeira e plataforma de aulas
`;
  return arquivos;
}
