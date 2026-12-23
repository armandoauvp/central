/**
 * Conferidor do AI-Food: lê o código que a IA gerou e aponta o que não é da
 * marca. Roda todo no navegador; nada do que é colado sai da página.
 */
import { NOME_MARCA } from "./adaptar-codigo";
import { coresDaMarca, tokenExiste } from "./tokens";
import type { Marca } from "./tipos";

export type Nivel = "erro" | "aviso";

export interface Achado {
  nivel: Nivel;
  tipo: "outra-marca" | "cor" | "fonte" | "token" | "transparencia" | "utm" | "acessibilidade";
  titulo: string;
  /** o que foi encontrado, como está no código */
  trecho: string;
  sugestao: string;
  linhas: number[];
}

type Lab = [number, number, number];

function rgbParaOklab(r: number, g: number, b: number): Lab {
  const f = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const [R, G, B] = [f(r), f(g), f(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function hexParaRgb(hex: string): Lab {
  let h = hex.slice(1);
  if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Lab;
}

function hslParaRgb(h: number, s: number, l: number): Lab {
  const [S, L] = [s / 100, l / 100];
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) => {
    const k = (n + (((h % 360) + 360) % 360) / 30) % 12;
    return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

const distancia = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const lab = (hex: string) => rgbParaOklab(...hexParaRgb(hex));

/** Cinza, preto e branco são livres nas duas marcas. */
const neutra = (c: Lab) => Math.hypot(c[1], c[2]) < 0.035;

/** Cores oficiais de terceiros que aparecem em peças da AUVP. */
const TERCEIROS = ["#25D366", "#128C7E", "#075E54", "#20BA5A", "#1EBE5D", "#20BD5A"].map(lab);

const IGUAL = 0.018;
const PARECIDA = 0.035;
const IDENTIDADE = /^--(primary|primary-emphasis|secondary|accent|brand|brand-dark|brand-hover|brand-gradient-from|brand-gradient-to|cta|cta-emphasis|ring)$/;

interface CorAchada {
  texto: string;
  rgb: Lab;
  indice: number;
}

function lerCores(codigo: string): CorAchada[] {
  const cores: CorAchada[] = [];
  const buscar = (re: RegExp, ler: (m: RegExpMatchArray) => Lab | null) => {
    for (const m of codigo.matchAll(re)) {
      const rgb = ler(m);
      if (rgb) cores.push({ texto: m[0], rgb, indice: m.index ?? 0 });
    }
  };
  // O que vem antes do # evita confundir cor com âncora (href="#fade") e entidade (&#123;).
  buscar(/(?<![\w&/"'=]|href=["'])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/gi, (m) => hexParaRgb(m[0]));
  buscar(/(?<=(?<!href=|id=)["'])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3})(?=["'])/gi, (m) => hexParaRgb(m[0]));
  buscar(/rgba?\(\s*(\d+)[\s,_]+(\d+)[\s,_]+(\d+)[^)]*\)/gi, (m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  buscar(/hsla?\(\s*([\d.]+)(?:deg)?[\s,_]+([\d.]+)%[\s,_]+([\d.]+)%[^)]*\)/gi, (m) => hslParaRgb(Number(m[1]), Number(m[2]), Number(m[3])));
  // Token declarado com o valor de outra paleta: --primary: 155 93% 11%;
  buscar(/(?<=--[\w-]+\s*:\s*)([\d.]+) ([\d.]+)% ([\d.]+)%/g, (m) => hslParaRgb(Number(m[1]), Number(m[2]), Number(m[3])));
  return cores;
}

const FAMILIAS_TAILWIND: Record<string, { token: string; estranhaEm?: Marca }> = {
  green: { token: "success", estranhaEm: "escola" },
  emerald: { token: "success", estranhaEm: "escola" },
  teal: { token: "success", estranhaEm: "escola" },
  lime: { token: "success", estranhaEm: "escola" },
  yellow: { token: "warning", estranhaEm: "capital" },
  amber: { token: "warning", estranhaEm: "capital" },
  orange: { token: "warning" },
  red: { token: "destructive" },
  rose: { token: "destructive" },
  pink: { token: "accent" },
  fuchsia: { token: "accent" },
  purple: { token: "accent" },
  violet: { token: "accent" },
  indigo: { token: "info" },
  blue: { token: "info" },
  sky: { token: "info" },
  cyan: { token: "info" },
};

const FONTES_OK = /^(anek latin|anek|roboto|sora|sans-serif|serif|monospace|system-ui|ui-sans-serif|ui-monospace|-apple-system|blinkmacsystemfont|segoe ui|arial|helvetica|helvetica neue|inherit|initial|unset|menlo|consolas|courier new|roboto mono|sfmono-regular|monaco)$/i;

export function conferir(codigo: string, marca: Marca): Achado[] {
  const outra: Marca = marca === "capital" ? "escola" : "capital";
  const minhas = coresDaMarca(marca).map((c) => ({ ...c, lab: lab(c.hex), grafico: c.nome.startsWith("--chart") }));
  const alheias = coresDaMarca(outra)
    .filter((c) => IDENTIDADE.test(c.nome))
    .map((c) => ({ ...c, lab: lab(c.hex) }))
    .filter((c) => !neutra(c.lab));

  const achados = new Map<string, Achado>();
  const linhaDe = (i: number) => codigo.slice(0, i).split("\n").length;
  const anotar = (a: Omit<Achado, "linhas">, indice: number) => {
    const chave = `${a.tipo}|${a.trecho.toLowerCase()}`;
    const linha = linhaDe(indice);
    const ja = achados.get(chave);
    if (!ja) achados.set(chave, { ...a, linhas: [linha] });
    else if (!ja.linhas.includes(linha)) ja.linhas.push(linha);
  };

  // Cores escritas à mão
  for (const { texto, rgb, indice } of lerCores(codigo)) {
    const c = rgbParaOklab(...rgb);
    if (neutra(c) || TERCEIROS.some((t) => distancia(t, c) < 0.01)) continue;
    const proxima = minhas
      .filter((m) => !neutra(m.lab))
      .map((m) => ({ ...m, d: distancia(m.lab, c) }))
      .sort((a, b) => a.d - b.d || Number(a.grafico) - Number(b.grafico));
    // Cor de gráfico só vale se for a própria: há tons parecidos com o da outra marca.
    if (proxima.some((m) => m.d < (m.grafico ? 0.008 : IGUAL))) continue;
    const token = `hsl(var(${proxima[0].nome}))`;
    if (alheias.some((o) => distancia(o.lab, c) < PARECIDA)) {
      anotar({ nivel: "erro", tipo: "outra-marca", titulo: `Cor da ${NOME_MARCA[outra]}`, trecho: texto, sugestao: "Se é destaque, use hsl(var(--primary)); se é texto, hsl(var(--primary-emphasis))." }, indice);
    } else if (proxima[0].d >= IGUAL) {
      anotar({ nivel: "aviso", tipo: "cor", titulo: `Cor fora da paleta da ${NOME_MARCA[marca]}`, trecho: texto, sugestao: `O token mais próximo é ${token}. Confira se o papel combina.` }, indice);
    }
  }

  // Paleta padrão do Tailwind
  for (const m of codigo.matchAll(/(?<![\w-])((?:[\w-]+:)*)(bg|text|border|ring|from|via|to|fill|stroke|divide|outline|shadow|decoration)-([a-z]+)-(\d{2,3})(?:\/\d+)?(?![\w-])/g)) {
    const familia = FAMILIAS_TAILWIND[m[3]];
    if (!familia) continue;
    const estranha = familia.estranhaEm === marca;
    anotar({
      nivel: estranha ? "erro" : "aviso",
      tipo: estranha ? "outra-marca" : "cor",
      titulo: estranha ? `Classe com a cor da ${NOME_MARCA[outra]}` : "Classe da paleta padrão do Tailwind",
      trecho: m[0],
      sugestao: `Use ${m[2]}-primary se for destaque, ou ${m[2]}-${familia.token} se for estado.`,
    }, m.index ?? 0);
  }

  // Nome da outra marca
  for (const m of codigo.matchAll(new RegExp(NOME_MARCA[outra].replace(" ", "\\s+"), "gi"))) {
    anotar({ nivel: "aviso", tipo: "outra-marca", titulo: `Cita a ${NOME_MARCA[outra]}`, trecho: m[0], sugestao: "Confira se a citação é proposital." }, m.index ?? 0);
  }

  // Fontes
  const semVar = (t: string) => t.replace(/var\([^)]*\)/g, "");
  const fonte = (nome: string, indice: number) => {
    const limpa = nome.trim().replace(/^["'`\\]+|["'`\\]+$/g, "");
    if (!limpa || /[${}:()]/.test(limpa) || FONTES_OK.test(limpa)) return;
    anotar({ nivel: "erro", tipo: "fonte", titulo: "Fonte que não é da marca", trecho: limpa, sugestao: "Título em Anek Latin, texto em Roboto e botão em Sora." }, indice);
  };
  for (const m of codigo.matchAll(/font-family\s*:\s*((?:"[^"]*"|'[^']*'|[^;}"'<\n])+)/gi)) if (m[1].trim()) semVar(m[1]).split(",").forEach((f) => fonte(f, m.index ?? 0));
  for (const m of codigo.matchAll(/fontFamily\s*:\s*(["'`])(.*?)\1\s*[,}\n]/g)) semVar(m[2]).split(",").forEach((f) => fonte(f, m.index ?? 0));
  for (const m of codigo.matchAll(/fonts\.googleapis\.com\/css2?\?([^"')\s]+)/g)) {
    for (const f of m[1].matchAll(/family=([^:&|]+)/g)) fonte(decodeURIComponent(f[1].replace(/\+/g, " ")), m.index ?? 0);
  }

  // Tokens que não existem
  const declarados = new Set([...codigo.matchAll(/(--[\w-]+)["']?\s*:/g)].map((m) => m[1]));
  for (const m of codigo.matchAll(/var\((--[\w-]+)/g)) {
    // Nome terminado em "-" é montado em tempo de execução: `--chart-${i}`.
    if (/-N?$/.test(m[1]) || declarados.has(m[1]) || tokenExiste(m[1]) || m[1].startsWith("--radix-") || m[1].startsWith("--tw-")) continue;
    anotar({ nivel: "aviso", tipo: "token", titulo: "Token que não existe no Design System", trecho: m[1], sugestao: "Troque por um token da marca ou declare a variável." }, m.index ?? 0);
  }

  // Regras da casa
  const etf = /\b(AUVP11|AUPO11|AREA11|ABTC11)\b/.exec(codigo);
  if (etf && !/Aviso de transpar[êe]ncia/i.test(codigo)) {
    anotar({ nivel: "erro", tipo: "transparencia", titulo: "Falta o aviso de transparência dos ETFs", trecho: etf[0], sugestao: "Inclua, visível: \"Aviso de transparência: A AUVP recebe remuneração relacionada a todos os ETFs deste site.\"" }, etf.index);
  }
  const checkout = /href\s*=\s*["'{`]+[^"'`}]*(checkout|hotmart|pay\.|kiwify|eduzz)[^"'`}]*/i.exec(codigo);
  if (checkout && !/utm_/i.test(codigo)) {
    anotar({ nivel: "aviso", tipo: "utm", titulo: "Link de checkout sem repasse de UTM", trecho: checkout[0].slice(0, 80), sugestao: "Leve os parâmetros utm_* da URL para o checkout e os links internos, guardados no sessionStorage." }, checkout.index);
  }
  const semFoco = /outline\s*:\s*(?:none|0)\b|(?<![\w-:])outline-none/.exec(codigo);
  if (semFoco && !/focus-visible/.test(codigo)) {
    anotar({ nivel: "aviso", tipo: "acessibilidade", titulo: "Foco do teclado escondido", trecho: semFoco[0], sugestao: "Ponha um anel de 2px em --ring no :focus-visible." }, semFoco.index);
  }
  const animacao = /@keyframes|animation\s*:/.exec(codigo);
  if (animacao && !/prefers-reduced-motion|motion-reduce|motion-safe|useReducedMotion/.test(codigo)) {
    anotar({ nivel: "aviso", tipo: "acessibilidade", titulo: "Animação sem movimento reduzido", trecho: animacao[0], sugestao: "Desligue a animação em @media (prefers-reduced-motion: reduce)." }, animacao.index);
  }
  for (const m of codigo.matchAll(/<img\b(?:[^>"'{]|"[^"]*"|'[^']*'|\{[^}]*\})*>/g)) {
    if (!/\balt\s*=/.test(m[0])) anotar({ nivel: "aviso", tipo: "acessibilidade", titulo: "Imagem sem alt", trecho: m[0].slice(0, 80), sugestao: "Descreva a imagem, ou use alt=\"\" se for decorativa." }, m.index ?? 0);
  }

  return [...achados.values()].sort((a, b) => Number(a.nivel === "aviso") - Number(b.nivel === "aviso") || a.linhas[0] - b.linhas[0]);
}

/** Pedido pronto para devolver à IA com o que precisa mudar. */
export function pedidoDeCorrecao(achados: Achado[], marca: Marca): string {
  // Não nomeia a outra marca: seria reapresentar a paleta que causou o problema.
  const linhas = achados.map((a, i) => {
    const titulo = a.tipo === "outra-marca" ? "Não pertence a esta marca" : a.titulo;
    return `${i + 1}. ${titulo}: \`${a.trecho}\` (linha ${a.linhas.join(", ")}). ${a.sugestao}`;
  });
  return `Este projeto é ${NOME_MARCA[marca]}, e só ${NOME_MARCA[marca]}. Corrija os pontos abaixo no código que você gerou, sem mudar mais nada, e devolva o arquivo completo:\n\n${linhas.join("\n")}`;
}
