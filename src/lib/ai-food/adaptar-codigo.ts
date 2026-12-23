/**
 * Deixa o código de um componente falando de uma marca só.
 *
 * Os exemplos do Design System nasceram com a cor da Capital como reserva
 * (`var(--primary, 155 93% 11%)`) e alguns valores fixos. Copiados para um
 * projeto da outra marca, eram eles que ensinavam a IA a misturar as paletas.
 * Aqui tudo vira token; o valor de cada token vai no próprio prompt.
 */
import type { Marca } from "./tipos";
import { ehTokenDeCor, valorToken } from "./tokens";

export const NOME_MARCA: Record<Marca, string> = { capital: "AUVP Capital", escola: "AUVP Escola" };

const VERDE = String.raw`(?:#023619|hsl\(155[ ,_]+93%[ ,_]+11%\))`;
const re = (s: string, f = "gi") => new RegExp(s, f);

/** Texto branco fixo sobre fundo de token vira o par do token (no dourado, branco é ilegível). */
function parearTexto(bloco: string): string {
  const fundo = bloco.match(/background(?:-color)?\s*:\s*hsl\(var\(--(primary|secondary|accent|brand|cta|success|warning|info|error|destructive)\)\)/);
  if (!fundo) return bloco;
  return bloco.replace(/((?:^|[;{\s"'])color\s*:\s*)(?:#fff(?:fff)?|white)\b/gi, `$1hsl(var(--${fundo[1]}-foreground))`);
}

const PAPEL_TAILWIND: Record<string, string> = {
  green: "success", emerald: "success", amber: "warning", orange: "warning", red: "error", blue: "info", purple: "accent",
};

const ESTADOS_FIXOS: [RegExp, string][] = [
  [/rgba\(\s*34\s*,\s*197\s*,\s*94\s*,\s*([\d.]+)\s*\)/g, "success"],
  [/rgba\(\s*59\s*,\s*130\s*,\s*246\s*,\s*([\d.]+)\s*\)/g, "info"],
  [/rgba\(\s*245\s*,\s*158\s*,\s*11\s*,\s*([\d.]+)\s*\)/g, "warning"],
  [/rgba\(\s*239\s*,\s*68\s*,\s*68\s*,\s*([\d.]+)\s*\)/g, "error"],
  [/hsl\(142 76% 95%\)/g, "success / .1"],
  [/hsl\(142 71% 80%\)/g, "success / .3"],
  [/hsl\(28 100% 92%\)/g, "warning / .15"],
  [/#16a34a|#059669|#34d399|hsl\(142 71% 25%\)/gi, "success"],
  [/#2563eb|#60a5fa/gi, "info"],
  [/#7c3aed|#a78bfa/gi, "accent"],
  [/hsl\(28 80% 30%\)/g, "warning-foreground"],
];

/**
 * O widget de logos guarda as peças das duas marcas no mesmo arquivo. Para a IA
 * o que serve é a lista dos arquivos oficiais da marca do projeto.
 */
const LOGOS = "https://raw.githubusercontent.com/armandocustodio-ds/designsystemauvp/main/";
export function codigoDosLogos(marca: Marca): string {
  const arquivos: [string, string][] =
    marca === "capital"
      ? [
          ["Horizontal preta (preferida, fundo claro)", "AUVP%20CAPITAL%20HORIZONTAL%20PRETA.svg"],
          ["Horizontal branca (preferida, fundo escuro)", "AUVP%20CAPITAL%20HORIZONTAL%20BRANCA.svg"],
          ["Vertical preta (fundo claro)", "AUVP%20CAPITAL%20VERTICAL%20PRETA.svg"],
          ["Vertical branca (fundo escuro)", "AUVP%20CAPITAL%20VERTICAL%20BRANCA.svg"],
        ]
      : [
          ["Vertical (preferida, fundo escuro)", "AUVP%20-%20VERTICAL%20AMARELO%20(PRINCIPAL).svg"],
          ["Vertical preta (preferida, fundo claro)", "AUVP%20-%20VERTICAL%20PRETO.svg"],
          ["Vertical branca (fundo escuro)", "AUVP%20-%20VERTICAL%20BRANCO.svg"],
          ["Horizontal (fundo escuro)", "AUVP%20-%20HORIZONTAL%20AMARELO%20(PRINCIPAL).svg"],
          ["Horizontal preta (fundo claro)", "AUVP%20-%20HORIZONTAL%20PRETO.svg"],
          ["Horizontal branca (fundo escuro)", "AUVP%20-%20HORIZONTAL%20BRANCO.svg"],
        ];
  const itens = arquivos.map(([uso, arquivo]) => `<!-- ${uso} -->\n<img src="${LOGOS}${arquivo}" alt="${NOME_MARCA[marca]}" height="48">`);
  return `${itens.join("\n\n")}\n\n<!-- Área livre nos quatro lados: a altura da letra U do logotipo. Tamanho mínimo: 120 x 16px na horizontal e 60 x 56px na vertical -->`;
}

export function adaptarCodigo(codigo: string, marca: Marca): string {
  if (!codigo) return "";
  let s = codigo;

  // Reserva dentro de var(): some, porque o prompt define o token.
  s = s.replace(/var\((--[\w-]+)\s*,\s*([^()]+)\)/g, (tudo, nome: string, reserva: string) => {
    if (!ehTokenDeCor(nome)) return tudo;
    return /^#/.test(reserva.trim()) ? `hsl(var(${nome}))` : `var(${nome})`;
  });

  // Declaração de token com valor de uma marca: troca pelo valor da marca pedida.
  s = s.replace(/(--[\w-]+)(\s*:\s*)-?[\d.]+ [\d.]+% [\d.]+%;[ \t]*(?:\/\*[^*]*\*\/)?/g, (tudo, nome: string, sep: string) => {
    const v = valorToken(nome, marca, "claro");
    return v ? `${nome}${sep}${v.css};` : tudo;
  });

  // Moldura escura de demonstração: na Capital é a cor da marca; na Escola, grafite.
  const escuro = marca === "capital" ? "hsl(var(--primary))" : "#18181B";
  s = s.replace(re(String.raw`(<div style="background:\s*)${VERDE}`), `$1${escuro}`);
  s = s.replace(/bg-\[hsl\(155_93%_11%\)\]/g, marca === "capital" ? "bg-primary" : "bg-zinc-900");

  // Verde fixo → token, conforme o papel que a cor cumpre.
  s = s.replace(re(String.raw`(background(?:-color)?\s*:\s*)${VERDE}`), "$1hsl(var(--primary))");
  s = s.replace(re(VERDE), "hsl(var(--primary-emphasis))");
  s = s.replace(/rgba\(\s*2\s*,\s*54\s*,\s*25\s*,\s*([\d.]+)\s*\)/g, "hsl(var(--primary) / $1)");
  s = s.replace(/#5A8770/gi, "hsl(var(--brand))").replace(/#74a18c/gi, "hsl(var(--brand-hover))");
  s = s.replace(/#1a1a1a 0%, #f59e0b 100%/gi, "hsl(var(--brand-gradient-from)) 0%, hsl(var(--brand-gradient-to)) 100%");
  s = s.replace(/#f59e0b/gi, "hsl(var(--warning))");
  s = s.replace(/\{[^{}]*\}|style="[^"]*"/g, parearTexto);

  // Sombra e véu tingidos com o tom escuro de uma marca → preto.
  s = s.replace(/rgba\(\s*11\s*,\s*41\s*,\s*4\s*,/g, "rgba(0,0,0,");

  // Cores de estado escritas à mão → token do mesmo papel.
  for (const [padrao, token] of ESTADOS_FIXOS) {
    s = s.replace(padrao, (_t, alfa?: unknown) => {
      const [nome, fixo] = token.split(" / ");
      const a = typeof alfa === "string" ? alfa : fixo;
      return `hsl(var(--${nome})${a ? ` / ${a}` : ""})`;
    });
  }

  // Gradiente entre dois tons do mesmo papel vira cor lisa.
  s = s.replace(/linear-gradient\(135deg,\s*(hsl\(var\(--[\w-]+\)\)),\s*\1\)/g, "$1");

  // Capa do livro: a cor de saída é a da marca.
  s = s
    .replace(/(color = )"#F0BF4F"/g, '$1"hsl(var(--primary))"')
    .replace(/--color: #F0BF4F;/g, "--color: hsl(var(--primary));")
    .replace(/#E9AB53/gi, "hsl(var(--accent))");

  // Paleta padrão do Tailwind → tokens semânticos.
  s = s.replace(
    /\b(bg|text|border|ring|from|via|to|fill|stroke)-(green|emerald|amber|yellow|orange|red|blue|purple)-(\d{2,3})(\/\d+)?/g,
    (_t, uso: string, cor: string, tom: string, alfa = "") => {
      const n = Number(tom);
      if (cor === "yellow") return uso === "text" ? "text-primary-emphasis" : `${uso}-primary${alfa}`;
      const token = PAPEL_TAILWIND[cor];
      if (alfa) return `${uso}-${token}${alfa}`;
      if (uso === "bg" && n <= 200) return `bg-${token}/10`;
      if (uso === "border" && n <= 300) return `border-${token}/30`;
      return `${uso}-${token}`;
    },
  );

  // Dourado puro não se lê sobre fundo claro (1,7:1): como texto, usa o tom de ênfase.
  // O player fica de fora: o vídeo é sempre preto, e ali o dourado é que se lê.
  if (marca === "escola" && !/PlataformaPlayer|class="pp-/.test(s)) {
    s = s
      .replace(/((?:^|[;{\s"'])color\s*:\s*["']?hsl\(var\(--)(?:primary|accent|brand)(?=\)\))/gm, "$1primary-emphasis")
      .replace(/(?<![\w-])text-(?:primary|accent|brand)(?![\w-])/g, "text-primary-emphasis");
  }

  // Contexto de marca do site: fora da Central ele não existe.
  s = s
    .replace(/^import \{ useBrand \}.*\n/gm, "")
    .replace(/^\s*const \{ brand \} = useBrand\(\);\n/gm, "");

  // Nomes e adjetivos de cor nos textos de exemplo e comentários.
  const outra = NOME_MARCA[marca === "capital" ? "escola" : "capital"];
  const minha = NOME_MARCA[marca];
  s = s.split(outra).join(s.includes(minha) ? "AUVP Produtos" : minha);
  s = s
    .replace(/key: "(capital|escola)"/g, (_t, k: string) => `key: "${k === marca ? "marca" : "produtos"}"`)
    .replace(/\(Capital, light\)/g, "(tema claro)")
    .replace(/Identidade visual Capital\/Escola via contexto de marca\./g, "")
    .replace(/; 320ms nas LPs da Escola\./g, marca === "escola" ? "; 320ms nas landing pages." : ".")
    .replace(/^.*Escola LP: .*\n/gm, (l) => (marca === "escola" ? l.replace("Escola LP", "Landing page") : ""))
    .replace(/destaque amarelo/g, "destaque em --primary")
    .replace(/check verde/g, "check em --success")
    .replace(/verde oficial → verde escuro WhatsApp/g, "tons oficiais do WhatsApp")
    .replace(/verde-acento/gi, "cor da marca")
    .replace(/brancos\/dourados/g, "brancos, com o progresso em --primary")
    .replace(/\(padrão: amarelo\)/g, "(padrão: --primary)");

  return s.trim();
}

/** Tira os comentários que descrevem as duas marcas (o Button tem vários). */
export const semComentariosDeMarca = (codigo: string) =>
  codigo
    // (?<!\w) preserva accept="image/*", que não abre comentário.
    .replace(/(?<!\w)\/\*[\s\S]*?\*\//g, (c) => (/capital|escola|verde|amarel|dourad/i.test(c) ? "" : c))
    .replace(/^[ \t]*(?:\{\})?[ \t]*\n(?=[ \t]*\n)/gm, "");
