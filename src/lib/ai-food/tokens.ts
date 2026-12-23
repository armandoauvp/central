/**
 * Tokens de cor com valor resolvido por marca e tema.
 *
 * A fonte é docs/figma/design-tokens.json, extraído de src/index.css — o CI
 * (design-tokens.yml) barra o merge se os dois divergirem.
 */
import tokensJson from "../../../docs/figma/design-tokens.json";
import type { Marca, Tema, TemaPrompt } from "./tipos";

type Modo = "capital-light" | "capital-dark" | "escola-light" | "escola-dark";
interface TokenJson {
  tipo: string;
  modos: Partial<Record<Modo, { valor: unknown; css: string }>>;
}
const TOKENS = tokensJson.tokens as unknown as Record<string, TokenJson>;

const modo = (marca: Marca, tema: Tema): Modo => `${marca}-${tema === "claro" ? "light" : "dark"}` as Modo;

/** O HSL arredondado desvia 1 ou 2 pontos do hex de marca; aqui vale o hex oficial. */
const HEX_OFICIAL: Record<string, string> = { "#023620": "#023619", "#5A876C": "#5A8770", "#F0C051": "#EFBF4E" };

const USO: Record<string, string> = {
  "--background": "fundo da página",
  "--foreground": "texto principal",
  "--card": "fundo de card",
  "--card-foreground": "texto dentro de card",
  "--popover": "fundo de menu, tooltip e popover",
  "--popover-foreground": "texto dentro de popover",
  "--primary": "ação principal: fundo do botão primário, item ativo",
  "--primary-foreground": "texto e ícone SOBRE --primary",
  "--primary-emphasis": "cor da marca usada como TEXTO ou borda sobre o fundo",
  "--secondary": "ação secundária",
  "--secondary-foreground": "texto sobre --secondary",
  "--secondary-emphasis": "--secondary usado como texto",
  "--muted": "superfície discreta, trilho, hover de lista",
  "--muted-foreground": "texto secundário, legenda, placeholder",
  "--accent": "destaque pontual: ícone, item selecionado",
  "--accent-foreground": "texto sobre --accent",
  "--destructive": "ação destrutiva",
  "--destructive-foreground": "texto sobre --destructive",
  "--success": "sucesso, concluído, variação positiva",
  "--success-foreground": "texto sobre --success",
  "--warning": "atenção",
  "--warning-foreground": "texto sobre --warning",
  "--info": "informação",
  "--info-foreground": "texto sobre --info",
  "--error": "erro, validação, variação negativa",
  "--error-foreground": "texto sobre --error",
  "--border": "borda e divisor",
  "--input": "borda de campo",
  "--ring": "anel de foco",
  "--brand": "cor da marca em detalhe gráfico",
  "--brand-foreground": "texto sobre --brand",
  "--brand-dark": "tom profundo da marca",
  "--brand-hover": "hover sobre --brand",
  "--brand-gradient-from": "início do gradiente de progresso",
  "--brand-gradient-to": "fim do gradiente de progresso",
  "--cta": "fundo do CTA de site e landing page",
  "--cta-foreground": "texto do CTA",
  "--cta-emphasis": "CTA como texto ou borda (hover)",
};

const ESSENCIAIS = Object.keys(USO);
const COR = /^-?[\d.]+(deg)? [\d.]+% [\d.]+%$/;

export const ehTokenDeCor = (nome: string) =>
  Object.values(TOKENS[nome]?.modos ?? {}).some((m) => m && COR.test(m.css));

export function valorToken(nome: string, marca: Marca, tema: Tema): { css: string; hex: string } | null {
  const m = TOKENS[nome]?.modos[modo(marca, tema)];
  if (!m || !COR.test(m.css)) return null;
  const hex = String(m.valor).toUpperCase();
  return { css: m.css, hex: HEX_OFICIAL[hex] ?? hex };
}

/** Todas as cores que a marca usa, nos dois temas (inclui a paleta de gráficos). */
export function coresDaMarca(marca: Marca): { nome: string; hex: string; tema: Tema }[] {
  return Object.keys(TOKENS)
    .filter((nome) => !nome.startsWith("--cubo") && !nome.startsWith("--sidebar"))
    .flatMap((nome) =>
      (["claro", "escuro"] as const).flatMap((tema) => {
        const v = valorToken(nome, marca, tema);
        return v ? [{ nome, hex: v.hex, tema }] : [];
      }),
    );
}

const PALETAS = [/^--chart-\d$/, /^--chart-seq-\d$/, /^--chart-div-(neg|mid|pos)$/];

/** Nomes dos tokens citados num código, por var() ou por classe do Tailwind. */
export function tokensUsados(codigo: string): string[] {
  return Object.keys(TOKENS).filter((nome) => {
    if (!ehTokenDeCor(nome) || nome.startsWith("--sidebar") || nome.startsWith("--cubo")) return false;
    const curto = nome.slice(2);
    return (
      codigo.includes(`var(${nome}`) ||
      new RegExp(`(?:bg|text|border|ring|from|via|to|fill|stroke|divide|outline|shadow|decoration|accent)-${curto}(?![\\w-])`).test(codigo) ||
      (/^--chart-\d$/.test(nome) && /var\(--chart-\$\{/.test(codigo))
    );
  });
}

function bloco(seletor: string, marca: Marca, tema: Tema, nomes: string[]): string {
  const linhas = nomes.flatMap((nome) => {
    const v = valorToken(nome, marca, tema);
    if (!v) return [];
    const uso = USO[nome] ? ` ${USO[nome]}` : "";
    return [`  ${nome}: ${v.css}; /* ${v.hex}${uso} */`];
  });
  return `${seletor} {\n${linhas.join("\n")}\n}`;
}

/** Bloco CSS pronto para colar, só com a marca pedida. */
export function cssTokens(marca: Marca, tema: TemaPrompt, extras: string[] = [], completo = true): string {
  const base = completo ? ESSENCIAIS : ["--background", "--foreground", "--card", "--muted", "--muted-foreground", "--border", "--ring", "--primary", "--primary-foreground", "--primary-emphasis"];
  const graficos = completo ? Object.keys(TOKENS).filter((n) => PALETAS.some((p) => p.test(n))) : [];
  const nomes = [...new Set([...base, ...graficos, ...extras])];
  if (tema === "claro") return bloco(":root", marca, "claro", nomes);
  if (tema === "escuro") return bloco(":root", marca, "escuro", nomes);
  return `${bloco(":root", marca, "claro", nomes)}\n${bloco(".dark", marca, "escuro", nomes)}`;
}

/** Mapa do Tailwind que faz `bg-primary`, `text-muted-foreground` etc. existirem. */
export const TAILWIND_CONFIG = `tailwind.config = {
  darkMode: "class",
  theme: { extend: {
    fontFamily: {
      anek: ['"Anek Latin"', "sans-serif"],
      roboto: ["Roboto", "sans-serif"],
      sora: ["Sora", "sans-serif"],
    },
    borderRadius: { lg: "0.75rem", md: "calc(0.75rem - 2px)", sm: "calc(0.75rem - 4px)" },
    colors: Object.fromEntries([
      "background","foreground","border","input","ring",
      "card","card-foreground","popover","popover-foreground",
      "primary","primary-foreground","primary-emphasis",
      "secondary","secondary-foreground","secondary-emphasis",
      "muted","muted-foreground","accent","accent-foreground",
      "destructive","destructive-foreground","success","success-foreground",
      "warning","warning-foreground","info","info-foreground","error","error-foreground",
      "brand","brand-foreground","brand-dark","brand-hover",
      "cta","cta-foreground","cta-emphasis",
    ].map((t) => [t, \`hsl(var(--\${t}) / <alpha-value>)\`])),
  } },
};`;

export const tokenExiste = (nome: string) => nome in TOKENS;
